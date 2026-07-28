"use client";

export default function FilterBar({ filters, active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {filters.map((f) => (
        <button
          key={f.value}
          onClick={() => onChange(f.value)}
          className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition ${
            active === f.value
              ? "border-peri bg-peri/15 text-peri"
              : "border-ink-600 text-fog-muted hover:text-fog"
          }`}
        >
          {f.label}
          {f.count !== undefined && (
            <span className="ml-1.5 opacity-60">({f.count})</span>
          )}
        </button>
      ))}
    </div>
  );
}
