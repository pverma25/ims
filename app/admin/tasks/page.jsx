"use client";

import { useEffect, useMemo, useState } from "react";
import TaskCard from "@/components/TaskCard";
import AssignTaskModal from "@/components/AssignTaskModal";
import ViewTaskModal from "@/components/ViewTaskModal";
import FilterBar from "@/components/FilterBar";

const FILTERS = [
  { value: "ALL", label: "All" },
  { value: "TODO", label: "To do" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "SUBMITTED", label: "Submitted" },
  { value: "COMPLETED", label: "Completed" },
];

export default function AdminTasks() {
  const [tasks, setTasks] = useState(null);
  const [interns, setInterns] = useState([]);
  const [projects, setProjects] = useState([]);
  const [assigning, setAssigning] = useState(false);
  const [viewingTask, setViewingTask] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const load = () => {
    fetch("/api/tasks").then((r) => r.json()).then((d) => setTasks(d.tasks || []));
    fetch("/api/interns").then((r) => r.json()).then((d) => setInterns(d.interns || []));
    fetch("/api/projects").then((r) => r.json()).then((d) => setProjects(d.projects || []));
  };

  useEffect(() => {
    load();
  }, []);

  const visible = useMemo(() => {
    let list = tasks || [];
    if (filter !== "ALL") {
      list = list.filter((t) =>
        t.internStatuses?.some((s) => s.status === filter)
      );
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.assignedTo?.some((u) => u.name?.toLowerCase().includes(q))
      );
    }
    return list;
  }, [tasks, filter, search]);

  async function onAction(action, task) {
    if (action === "delete" && confirm(`Delete "${task.title}"?`)) {
      await fetch(`/api/tasks/${task._id}`, { method: "DELETE" });
      load();
    }
    if (action === "view") {
      setViewingTask(task);
    }
  }

  return (
    <div className="mx-auto max-w-5xl animate-rise">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-signal">
            Task management
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold">
            All tasks
          </h1>
        </div>
        <button
          className="btn-amber text-xs"
          onClick={() => setAssigning(true)}
        >
          + Assign a task
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <FilterBar filters={FILTERS} active={filter} onChange={setFilter} />
        <input
          className="field max-w-xs"
          placeholder="Search tasks or interns..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="mt-6 grid gap-4">
        {!tasks ? (
          <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
            Loading tasks...
          </p>
        ) : visible.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="font-display text-lg">No tasks found</p>
            <p className="mt-1 text-sm text-fog-muted">
              Assign a task to interns and it will appear here.
            </p>
          </div>
        ) : (
          visible.map((t) => (
            <TaskCard
              key={t._id}
              task={t}
              viewer="ADMIN"
              onAction={onAction}
            />
          ))
        )}
      </div>

      {assigning && (
        <AssignTaskModal
          interns={interns}
          projects={projects}
          onClose={() => setAssigning(false)}
          onCreated={load}
        />
      )}

      {viewingTask && (
        <ViewTaskModal
          task={viewingTask}
          onClose={() => setViewingTask(null)}
        />
      )}
    </div>
  );
}
