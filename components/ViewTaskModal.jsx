"use client";

import Modal from "./Modal";
import StatusBadge from "./StatusBadge";

export default function ViewTaskModal({ task, onClose }) {
  if (!task) return null;

  return (
    <Modal title="Task Details" subtitle={`Project: ${task.project?.name || "None"}`} onClose={onClose}>
      <div className="space-y-6 mt-4">
        <div>
          <h3 className="text-xl font-semibold font-display text-fog">{task.title}</h3>
          <div className="mt-2 text-sm text-fog-muted whitespace-pre-wrap leading-relaxed bg-ink-900/50 p-4 rounded-xl border border-ink-800">
            {task.description}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-ink-900/30 border border-ink-800">
            <span className="block text-[10px] uppercase tracking-widest text-fog-muted mb-1">Priority</span>
            <span className="text-sm font-medium">{task.priority}</span>
          </div>
          <div className="p-4 rounded-xl bg-ink-900/30 border border-ink-800">
            <span className="block text-[10px] uppercase tracking-widest text-fog-muted mb-1">Deadline</span>
            <span className="text-sm font-medium">
              {task.deadline ? new Date(task.deadline).toLocaleString() : "No deadline"}
            </span>
          </div>
        </div>

        <div>
          <h4 className="text-[10px] uppercase tracking-widest text-fog-muted mb-3">Assigned Interns</h4>
          <div className="space-y-3">
            {task.assignedTo?.map((intern) => {
              const statusEntry = task.internStatuses?.find((s) => 
                s.intern === intern._id || s.intern?._id === intern._id || s.intern === intern
              );
              return (
                <div key={intern._id || intern} className="flex items-center justify-between p-3 rounded-xl bg-ink-900/50 border border-ink-800">
                  <span className="text-sm font-medium">{intern.name || "Unknown"}</span>
                  <StatusBadge status={statusEntry?.status || "TODO"} />
                </div>
              );
            })}
            {(!task.assignedTo || task.assignedTo.length === 0) && (
              <p className="text-sm text-fog-muted italic">No interns assigned</p>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
