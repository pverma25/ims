"use client";

import StatusBadge from "./StatusBadge";
import Countdown from "./Countdown";

const PRIORITY = {
  HIGH: "text-coral",
  MEDIUM: "text-amber-signal",
  LOW: "text-fog-muted",
};

export default function TaskCard({ task, viewer, onAction, currentUserId, selectable, selected, onSelect }) {
  // Determine status for current user
  let myStatus = task.myStatus;
  if (!myStatus && task.internStatuses && currentUserId) {
    const entry = task.internStatuses.find(
      (s) => s.intern === currentUserId || s.intern?.toString() === currentUserId
    );
    myStatus = entry?.status || "TODO";
  }
  if (!myStatus) myStatus = task.status || "TODO";

  const overdue =
    task.deadline &&
    new Date(task.deadline) < new Date() &&
    !["COMPLETED", "SUBMITTED"].includes(myStatus);
  const displayStatus = overdue ? "OVERDUE" : myStatus;
  const isCompleted = myStatus === "COMPLETED";

  return (
    <article
      className={`glass rounded-2xl p-5 transition hover:border-peri/40 ${
        isCompleted ? "opacity-75" : ""
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 flex items-start gap-4">
          {selectable && viewer === "INTERN" && !isCompleted && (
            <input 
              type="checkbox"
              className="mt-1 h-5 w-5 shrink-0 rounded border-ink-600 bg-ink-800 accent-mint cursor-pointer"
              checked={selected || false}
              onChange={(e) => onSelect?.(task, e.target.checked)}
            />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={displayStatus} />
              <span
                className={`font-mono text-[10px] uppercase tracking-wider ${
                  PRIORITY[task.priority]
                }`}
              >
                ▲ {task.priority?.toLowerCase()}
              </span>
              {task.project && (
                <span className="rounded-full bg-peri/10 px-2 py-0.5 font-mono text-[10px] text-peri">
                  {task.project.name || task.project}
                </span>
              )}
            </div>
            <h3 className="mt-2 font-display text-base font-semibold">
              {task.title}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-fog-muted line-clamp-2">
              {task.description}
            </p>
          </div>
        </div>

        {/* Completion tick for intern */}
        {viewer === "INTERN" && !isCompleted && (
          <button
            onClick={() => onAction?.("complete", task)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-ink-600 text-fog-muted transition hover:border-mint hover:text-mint"
            title="Mark as complete"
          >
            ✓
          </button>
        )}
        {isCompleted && (
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-mint/15 text-mint">
            ✓
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink-600 pt-3">
        <div className="flex flex-wrap items-center gap-4 text-xs text-fog-muted">
          {viewer === "ADMIN" && task.assignedTo && (
            <span>
              ◉{" "}
              {Array.isArray(task.assignedTo)
                ? task.assignedTo.length > 2
                  ? `${task.assignedTo
                      .slice(0, 2)
                      .map((u) => u.name)
                      .join(", ")} +${task.assignedTo.length - 2}`
                  : task.assignedTo.map((u) => u.name).join(", ")
                : task.assignedTo?.name}
            </span>
          )}
          {task.deadline && (
            <>
              <span className="font-mono text-[11px]">
                due{" "}
                {new Date(task.deadline).toLocaleDateString(undefined, {
                  day: "numeric",
                  month: "short",
                })}{" "}
                {new Date(task.deadline).toLocaleTimeString(undefined, {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <Countdown
                deadline={task.deadline}
                done={isCompleted}
              />
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {viewer === "INTERN" && myStatus === "TODO" && (
            <button
              className="btn-ghost text-xs"
              onClick={() => onAction?.("start", task)}
            >
              Start task
            </button>
          )}
          {viewer === "INTERN" &&
            ["TODO", "IN_PROGRESS", "CHANGES_REQUESTED"].includes(myStatus) && (
              <button
                className="btn-primary px-4 py-2 text-xs"
                onClick={() => onAction?.("submit", task)}
              >
                Submit work
              </button>
            )}
          {viewer === "ADMIN" && (
            <>
              <button
                className="btn-ghost text-xs"
                onClick={() => onAction?.("view", task)}
              >
                View
              </button>
              <button
                className="btn-ghost text-xs text-coral"
                onClick={() => onAction?.("delete", task)}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
