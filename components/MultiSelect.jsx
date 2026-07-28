"use client";

import { useState, useRef, useEffect } from "react";

export default function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = "Select...",
  labelKey = "name",
  valueKey = "_id",
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const filtered = options.filter((o) =>
    (o[labelKey] || "").toLowerCase().includes(search.toLowerCase())
  );

  function toggle(val) {
    if (selected.includes(val)) {
      onChange(selected.filter((s) => s !== val));
    } else {
      onChange([...selected, val]);
    }
  }

  const selectedLabels = options
    .filter((o) => selected.includes(o[valueKey]))
    .map((o) => o[labelKey]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="field flex items-center justify-between gap-2 text-left"
      >
        <span className={selectedLabels.length ? "text-fog" : "text-fog-muted/60"}>
          {selectedLabels.length > 0
            ? selectedLabels.length > 2
              ? `${selectedLabels.slice(0, 2).join(", ")} +${selectedLabels.length - 2} more`
              : selectedLabels.join(", ")
            : placeholder}
        </span>
        <span className="text-fog-muted text-xs">▾</span>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-xl border border-ink-600 bg-ink-800 shadow-lg max-h-60 overflow-auto">
          <div className="sticky top-0 bg-ink-800 p-2 border-b border-ink-600">
            <input
              className="w-full rounded-lg bg-ink-900/70 border border-ink-600 px-3 py-2 text-xs text-fog placeholder:text-fog-muted/60 outline-none"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          {filtered.length === 0 ? (
            <p className="px-3 py-4 text-xs text-fog-muted text-center">
              No options found
            </p>
          ) : (
            filtered.map((o) => {
              const val = o[valueKey];
              const checked = selected.includes(val);
              return (
                <label
                  key={val}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm cursor-pointer transition hover:bg-ink-700 ${
                    checked ? "text-fog" : "text-fog-muted"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(val)}
                    className="h-4 w-4 rounded accent-peri"
                  />
                  <span className="truncate">{o[labelKey]}</span>
                  {o.department && (
                    <span className="ml-auto text-xs text-fog-muted/60 truncate">
                      {o.department}
                    </span>
                  )}
                </label>
              );
            })
          )}
          {selected.length > 0 && (
            <div className="border-t border-ink-600 p-2">
              <button
                type="button"
                onClick={() => onChange([])}
                className="w-full text-center text-xs text-coral hover:text-coral/80 py-1"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
