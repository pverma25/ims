"use client";

import { useState } from "react";
import Modal from "./Modal";

export default function ReviewModal({ task, onClose, onReviewed }) {
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [selectedInternId, setSelectedInternId] = useState(
    task.internStatuses?.find((s) => s.status === "SUBMITTED")?.intern ||
      task.internStatuses?.[0]?.intern ||
      ""
  );

  async function review(action) {
    setBusy(true);
    const status = action === "approve" ? "COMPLETED" : "CHANGES_REQUESTED";
    try {
      await fetch(`/api/tasks/${task._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          feedback,
          internId: selectedInternId,
        }),
      });
      onReviewed();
      onClose();
    } catch {
      // silent
    } finally {
      setBusy(false);
    }
  }

  const submittedInterns =
    task.internStatuses?.filter((s) => s.status === "SUBMITTED") || [];

  return (
    <Modal
      title={`Review — ${task.title}`}
      subtitle="Approve or request changes for the intern's submission."
      onClose={onClose}
    >
      <div className="space-y-4">
        {submittedInterns.length > 1 && (
          <label className="block">
            <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
              Reviewing for
            </span>
            <select
              className="field"
              value={selectedInternId}
              onChange={(e) => setSelectedInternId(e.target.value)}
            >
              {submittedInterns.map((s) => {
                const intern = task.assignedTo?.find(
                  (u) => u._id === s.intern || u._id?.toString() === s.intern
                );
                return (
                  <option key={s.intern} value={s.intern}>
                    {intern?.name || s.intern}
                  </option>
                );
              })}
            </select>
          </label>
        )}

        <textarea
          className="field min-h-[100px] resize-y"
          placeholder="Feedback for the intern (optional)"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />

        <div className="flex gap-3">
          <button
            className="btn-primary flex-1 text-xs"
            disabled={busy}
            onClick={() => review("approve")}
          >
            ✓ Approve
          </button>
          <button
            className="flex-1 rounded-xl border border-amber-signal/50 bg-amber-signal/10 px-5 py-3 text-xs font-semibold text-amber-signal transition hover:bg-amber-signal/20"
            disabled={busy}
            onClick={() => review("changes")}
          >
            ↻ Request changes
          </button>
        </div>
      </div>
    </Modal>
  );
}
