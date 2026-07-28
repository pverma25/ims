"use client";

import { useState } from "react";
import Modal from "./Modal";
import MultiSelect from "./MultiSelect";

export default function AssignTaskModal({
  interns,
  projects,
  onClose,
  onCreated,
}) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    deadline: "",
    priority: "MEDIUM",
    projectId: "",
  });
  const [selectedInterns, setSelectedInterns] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (selectedInterns.length === 0) {
      setError("Please select at least one intern.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          assignedTo: selectedInterns,
          deadline: form.deadline || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "Could not assign the task.");
      onCreated();
      onClose();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title="Assign a task"
      subtitle="Assign to one or multiple interns. Deadline is optional."
      onClose={onClose}
    >
      {interns.length === 0 ? (
        <p className="text-sm text-fog-muted">
          No interns registered yet. Ask them to create an account first.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <input
            className="field"
            placeholder="Task title"
            value={form.title}
            onChange={set("title")}
            required
          />
          <textarea
            className="field min-h-[100px] resize-y"
            placeholder="Describe the work, expected outcome, and anything helpful"
            value={form.description}
            onChange={set("description")}
            required
          />
          <div>
            <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
              Assign to intern(s)
            </span>
            <MultiSelect
              options={interns}
              selected={selectedInterns}
              onChange={setSelectedInterns}
              placeholder="Select interns..."
              labelKey="name"
              valueKey="_id"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                Priority
              </span>
              <select
                className="field"
                value={form.priority}
                onChange={set("priority")}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                Project (optional)
              </span>
              <select
                className="field"
                value={form.projectId}
                onChange={set("projectId")}
              >
                <option value="">No project</option>
                {(projects || []).map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
              Deadline (optional)
            </span>
            <input
              className="field"
              type="datetime-local"
              value={form.deadline}
              onChange={set("deadline")}
            />
          </label>

          {error && (
            <p className="rounded-xl border border-coral/40 bg-coral/10 px-4 py-3 text-xs text-coral">
              {error}
            </p>
          )}

          <button className="btn-primary w-full" disabled={busy}>
            {busy
              ? "Assigning..."
              : `Assign to ${selectedInterns.length || 0} intern${
                  selectedInterns.length !== 1 ? "s" : ""
                }`}
          </button>
        </form>
      )}
    </Modal>
  );
}
