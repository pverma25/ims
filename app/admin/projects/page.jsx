"use client";

import { useEffect, useState } from "react";

export default function AdminProjects() {
  const [projects, setProjects] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  function load() {
    fetch("/api/projects").then((r) => r.json()).then((d) => setProjects(d.projects || []));
  }

  useEffect(() => {
    load();
  }, []);

  async function create(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      setName("");
      setDescription("");
      load();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl animate-rise">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-signal">
        Organization
      </p>
      <h1 className="mt-1 font-display text-3xl font-semibold">Projects</h1>
      <p className="mt-2 text-sm text-fog-muted">
        Create projects to group related tasks
      </p>

      <form
        onSubmit={create}
        className="mt-8 glass rounded-2xl p-6 space-y-4"
      >
        <h2 className="font-display text-base font-semibold">New project</h2>
        <input
          className="field"
          placeholder="Project name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <textarea
          className="field min-h-[60px] resize-y"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button className="btn-primary text-xs" disabled={busy}>
          {busy ? "Creating..." : "Create project"}
        </button>
      </form>

      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold mb-4">
          All projects
        </h2>
        {!projects ? (
          <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
            Loading...
          </p>
        ) : projects.length === 0 ? (
          <p className="glass rounded-2xl p-6 text-sm text-fog-muted text-center">
            No projects created yet
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {projects.map((p) => (
              <div key={p._id} className="glass rounded-2xl p-5">
                <h3 className="font-display text-base font-semibold">
                  {p.name}
                </h3>
                {p.description && (
                  <p className="mt-1 text-sm text-fog-muted">
                    {p.description}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-fog-muted">
                  <span>{p.taskCount} task{p.taskCount !== 1 ? "s" : ""}</span>
                  <span>
                    {new Date(p.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
