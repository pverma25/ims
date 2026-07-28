const STYLES = {
  TODO: "border-fog-muted/40 text-fog-muted",
  IN_PROGRESS: "border-peri/50 text-peri",
  SUBMITTED: "border-amber-signal/50 text-amber-signal",
  CHANGES_REQUESTED: "border-coral/50 text-coral",
  COMPLETED: "border-mint/50 text-mint",
  OVERDUE: "border-coral text-coral animate-pulseSoft",
};

const LABELS = {
  TODO: "To do",
  IN_PROGRESS: "In progress",
  SUBMITTED: "Submitted",
  CHANGES_REQUESTED: "Changes requested",
  COMPLETED: "Completed",
  OVERDUE: "Overdue",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${STYLES[status] || STYLES.TODO}`}
    >
      {LABELS[status] || status}
    </span>
  );
}
