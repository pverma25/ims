"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StatCard from "@/components/StatCard";
import TaskCard from "@/components/TaskCard";
import SubmitWorkModal from "@/components/SubmitWorkModal";
import PercentageRing from "@/components/PercentageRing";

export default function InternDashboard() {
  const [tasks, setTasks] = useState(null);
  const [user, setUser] = useState(null);
  const [broadcasts, setBroadcasts] = useState([]);
  const [submitting, setSubmitting] = useState(null);

  const load = () =>
    fetch("/api/tasks").then((r) => r.json()).then((d) => setTasks(d.tasks || []));

  useEffect(() => {
    load();
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user));
    fetch("/api/broadcast").then((r) => r.json()).then((d) => setBroadcasts(d.broadcasts || []));
  }, []);

  if (!tasks)
    return (
      <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
        Loading your deck...
      </p>
    );

  const userId = user?._id;

  // Calculate stats based on current user's status
  let open = 0,
    submitted = 0,
    completed = 0,
    total = 0;
  tasks.forEach((t) => {
    const myStatus = t.internStatuses?.find(
      (s) => s.intern === userId || s.intern?.toString() === userId
    );
    if (myStatus) {
      total++;
      if (["TODO", "IN_PROGRESS", "CHANGES_REQUESTED"].includes(myStatus.status))
        open++;
      if (myStatus.status === "SUBMITTED") submitted++;
      if (myStatus.status === "COMPLETED") completed++;
    }
  });

  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const activeTasks = tasks.filter((t) => {
    const myStatus = t.internStatuses?.find(
      (s) => s.intern === userId || s.intern?.toString() === userId
    );
    return myStatus && !["COMPLETED"].includes(myStatus.status);
  });
  const nextUp = [...activeTasks]
    .sort((a, b) => {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    })
    .slice(0, 5);

  async function onAction(action, task) {
    if (action === "submit") setSubmitting(task);
    if (action === "start") {
      await fetch(`/api/tasks/${task._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "IN_PROGRESS" }),
      });
      load();
    }
    if (action === "complete") {
      await fetch(`/api/tasks/${task._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "COMPLETED" }),
      });
      load();
    }
  }

  return (
    <div className="mx-auto max-w-5xl animate-rise">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-mint">
        Intern deck
      </p>
      <h1 className="mt-1 font-display text-3xl font-semibold">
        {user ? `Hey, ${user.name?.split(" ")[0]}` : "Dashboard"}
      </h1>
      <p className="mt-2 text-sm text-fog-muted">
        Here&apos;s where your work stands.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        <StatCard label="Open tasks" value={open} accent="text-peri" />
        <StatCard
          label="Awaiting review"
          value={submitted}
          accent="text-amber-signal"
        />
        <StatCard label="Completed" value={completed} accent="text-mint" />
        <div className="glass rounded-2xl p-5 flex items-center gap-4">
          <PercentageRing percentage={pct} size={56} strokeWidth={5} />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-fog-muted">
              Completion
            </p>
            <p className="font-display text-lg font-semibold">{pct}%</p>
          </div>
        </div>
      </div>

      {/* Recent broadcasts */}
      {broadcasts.length > 0 && (
        <section className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-semibold">
              📢 Messages from admin
            </h2>
            <Link
              href="/intern/messages"
              className="text-xs text-peri hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="glass rounded-2xl p-4">
            <p className="text-sm">{broadcasts[0].message}</p>
            <p className="mt-1 font-mono text-[11px] text-fog-muted">
              {new Date(broadcasts[0].createdAt).toLocaleString("en-IN")}
            </p>
          </div>
        </section>
      )}

      {/* Tasks */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">
            Next deadlines
          </h2>
          <Link
            href="/intern/tasks"
            className="text-xs text-peri hover:underline"
          >
            View all tasks →
          </Link>
        </div>
        <div className="mt-4 grid gap-4">
          {nextUp.length === 0 ? (
            <div className="glass rounded-2xl p-8 text-center">
              <p className="font-display text-lg">All clear 🛰</p>
              <p className="mt-1 text-sm text-fog-muted">
                No open tasks. New assignments will appear here.
              </p>
            </div>
          ) : (
            nextUp.map((t) => (
              <TaskCard
                key={t._id}
                task={t}
                viewer="INTERN"
                onAction={onAction}
                currentUserId={userId}
              />
            ))
          )}
        </div>
      </section>

      {submitting && (
        <SubmitWorkModal
          task={submitting}
          onClose={() => setSubmitting(null)}
          onSubmitted={load}
        />
      )}
    </div>
  );
}
