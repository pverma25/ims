"use client";

import { useEffect, useMemo, useState } from "react";
import TaskCard from "@/components/TaskCard";
import SubmitWorkModal from "@/components/SubmitWorkModal";
import FilterBar from "@/components/FilterBar";

const FILTERS = [
  { value: "ALL", label: "All" },
  { value: "TODO", label: "To do" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "SUBMITTED", label: "Submitted" },
  { value: "COMPLETED", label: "Completed" },
];

export default function InternTasks() {
  const [tasks, setTasks] = useState(null);
  const [user, setUser] = useState(null);
  const [submitting, setSubmitting] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [selectedTasks, setSelectedTasks] = useState(new Set());

  const load = () =>
    fetch("/api/tasks").then((r) => r.json()).then((d) => setTasks(d.tasks || []));

  useEffect(() => {
    load();
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user));
  }, []);

  const userId = user?._id;

  const visible = useMemo(() => {
    if (!tasks) return [];
    return tasks.filter((t) => {
      const myStatus = t.internStatuses?.find(
        (s) => s.intern === userId || s.intern?.toString() === userId
      );
      if (!myStatus) return false;
      if (filter === "ALL") return true;
      return myStatus.status === filter;
    });
  }, [tasks, filter, userId]);

  function onSelect(task, isSelected) {
    const next = new Set(selectedTasks);
    if (isSelected) next.add(task._id);
    else next.delete(task._id);
    setSelectedTasks(next);
  }

  async function completeSelected() {
    if (!confirm(`Are you sure you want to complete ${selectedTasks.size} tasks?`)) return;
    
    // Process sequentially or Promise.all. Using Promise.all for speed.
    await Promise.all(
      Array.from(selectedTasks).map((id) =>
        fetch(`/api/tasks/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "COMPLETED" }),
        })
      )
    );
    setSelectedTasks(new Set());
    load();
  }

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
      if (!confirm("Are you sure you want to mark this task as complete?")) return;
      await fetch(`/api/tasks/${task._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "COMPLETED" }),
      });
      load();
    }
  }

  return (
    <div className="mx-auto max-w-5xl animate-rise pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-mint">
            My work
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold">All tasks</h1>
        </div>
        {selectedTasks.size > 0 && (
          <button
            onClick={completeSelected}
            className="btn-primary"
          >
            ✓ Complete {selectedTasks.size} Selected
          </button>
        )}
      </div>

      <div className="mt-6">
        <FilterBar filters={FILTERS} active={filter} onChange={setFilter} />
      </div>

      <div className="mt-6 grid gap-4">
        {!tasks ? (
          <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
            Loading tasks...
          </p>
        ) : visible.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="font-display text-lg">No tasks here</p>
            <p className="mt-1 text-sm text-fog-muted">
              When your admin assigns you tasks, they&apos;ll appear here.
            </p>
          </div>
        ) : (
          visible.map((t) => (
            <TaskCard
              key={t._id}
              task={t}
              viewer="INTERN"
              onAction={onAction}
              currentUserId={userId}
              selectable={true}
              selected={selectedTasks.has(t._id)}
              onSelect={onSelect}
            />
          ))
        )}
      </div>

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
