"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StatCard from "@/components/StatCard";
import PercentageRing from "@/components/PercentageRing";

export default function AdminDashboard() {
  const [tasks, setTasks] = useState(null);
  const [interns, setInterns] = useState(null);
  const [troubles, setTroubles] = useState(null);
  const [passes, setPasses] = useState(null);

  useEffect(() => {
    fetch("/api/tasks").then((r) => r.json()).then((d) => setTasks(d.tasks || []));
    fetch("/api/interns").then((r) => r.json()).then((d) => setInterns(d.interns || []));
    fetch("/api/trouble").then((r) => r.json()).then((d) => setTroubles(d.troubles || []));
    fetch("/api/gate-pass").then((r) => r.json()).then((d) => setPasses(d.passes || []));
  }, []);

  if (!tasks || !interns)
    return (
      <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
        Loading mission data...
      </p>
    );

  const totalTasks = tasks.length;
  const allStatuses = tasks.flatMap(
    (t) => t.internStatuses?.map((s) => s.status) || []
  );
  const completedCount = allStatuses.filter((s) => s === "COMPLETED").length;
  const submittedCount = allStatuses.filter((s) => s === "SUBMITTED").length;
  const overallPct =
    allStatuses.length > 0
      ? Math.round((completedCount / allStatuses.length) * 100)
      : 0;
  const pendingPasses = (passes || []).filter(
    (p) => p.status === "PENDING"
  ).length;
  const openTroubles = (troubles || []).filter((t) => !t.isResolved).length;

  return (
    <div className="mx-auto max-w-6xl animate-rise">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-signal">
            Mission control
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold">
            Dashboard
          </h1>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/tasks" className="btn-amber text-xs">
            + Assign task
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total interns" value={interns.length} accent="text-peri" />
        <StatCard label="Total tasks" value={totalTasks} accent="text-amber-signal" />
        <StatCard
          label="Awaiting review"
          value={submittedCount}
          accent="text-amber-signal"
          hint="Submitted, pending review"
        />
        <StatCard
          label="Pending passes"
          value={pendingPasses}
          accent={pendingPasses > 0 ? "text-coral" : "text-fog"}
        />
        <StatCard
          label="Open troubles"
          value={openTroubles}
          accent={openTroubles > 0 ? "text-coral" : "text-fog"}
        />
      </div>

      {/* Overall completion */}
      <div className="mt-8 glass rounded-2xl p-6 flex items-center gap-6">
        <PercentageRing percentage={overallPct} size={90} />
        <div>
          <p className="font-display text-lg font-semibold">
            Overall completion
          </p>
          <p className="text-sm text-fog-muted">
            {completedCount} of {allStatuses.length} task assignments completed
            across all interns
          </p>
        </div>
      </div>

      {/* Quick links */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/interns"
          className="glass rounded-2xl p-5 group transition hover:border-peri/40"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-peri">
            Roster
          </p>
          <p className="mt-1 font-display text-lg font-semibold">
            Interns table
          </p>
          <p className="mt-1 text-xs text-fog-muted">
            View all interns, custom columns, and click to see full details
          </p>
        </Link>
        <Link
          href="/admin/broadcast"
          className="glass rounded-2xl p-5 group transition hover:border-amber-signal/40"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-signal">
            Communication
          </p>
          <p className="mt-1 font-display text-lg font-semibold">
            Broadcast
          </p>
          <p className="mt-1 text-xs text-fog-muted">
            Send messages to all or selected interns
          </p>
        </Link>
        <Link
          href="/admin/gate-pass"
          className="glass rounded-2xl p-5 group transition hover:border-mint/40"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint">
            Approvals
          </p>
          <p className="mt-1 font-display text-lg font-semibold">
            Gate passes
          </p>
          <p className="mt-1 text-xs text-fog-muted">
            {pendingPasses} pending request{pendingPasses !== 1 ? "s" : ""}
          </p>
        </Link>
      </div>
    </div>
  );
}
