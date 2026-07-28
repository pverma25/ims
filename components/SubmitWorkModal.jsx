"use client";

import { useState } from "react";
import Modal from "./Modal";

export default function SubmitWorkModal({ task, onClose, onSubmitted }) {
  const [content, setContent] = useState("");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`/api/tasks/${task._id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, link }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "Could not submit.");
      onSubmitted();
      onClose();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title={`Submit work — ${task.title}`}
      subtitle="Describe what you did and optionally link to your work."
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <textarea
          className="field min-h-[110px] resize-y"
          placeholder="What did you work on? What was the outcome?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
        <input
          className="field"
          placeholder="Link to your work (optional)"
          value={link}
          onChange={(e) => setLink(e.target.value)}
        />

        {error && (
          <p className="rounded-xl border border-coral/40 bg-coral/10 px-4 py-3 text-xs text-coral">
            {error}
          </p>
        )}

        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Submitting..." : "Submit work"}
        </button>
      </form>
    </Modal>
  );
}
