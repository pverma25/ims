"use client";

import { useState, useMemo } from "react";

export default function DataTable({
  columns,
  data,
  onRowClick,
  searchable = true,
  searchPlaceholder = "Search...",
}) {
  const [search, setSearch] = useState("");
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  const filtered = useMemo(() => {
    if (!search) return data;
    const q = search.toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        const val = col.accessor ? col.accessor(row) : row[col.key];
        return String(val || "")
          .toLowerCase()
          .includes(q);
      })
    );
  }, [data, search, columns]);

  const sorted = useMemo(() => {
    if (!sortCol) return filtered;
    return [...filtered].sort((a, b) => {
      const col = columns.find((c) => c.key === sortCol);
      const aVal = col?.accessor ? col.accessor(a) : a[sortCol];
      const bVal = col?.accessor ? col.accessor(b) : b[sortCol];
      const cmp = String(aVal || "").localeCompare(String(bVal || ""), undefined, {
        numeric: true,
      });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortCol, sortDir, columns]);

  function handleSort(key) {
    if (sortCol === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortCol(key);
      setSortDir("asc");
    }
  }

  return (
    <div>
      {searchable && (
        <div className="mb-4">
          <input
            className="field max-w-sm"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}
      <div className="overflow-x-auto rounded-2xl border border-ink-600">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-600 bg-ink-800/60">
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => col.sortable !== false && handleSort(col.key)}
                  className={`px-4 py-3 text-left font-mono text-[10px] uppercase tracking-[0.15em] text-fog-muted ${
                    col.sortable !== false
                      ? "cursor-pointer select-none hover:text-fog"
                      : ""
                  }`}
                >
                  <span className="flex items-center gap-1">
                    {col.label}
                    {sortCol === col.key && (
                      <span className="text-peri">
                        {sortDir === "asc" ? "↑" : "↓"}
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-fog-muted"
                >
                  No data found.
                </td>
              </tr>
            ) : (
              sorted.map((row, i) => (
                <tr
                  key={row._id || i}
                  onClick={() => onRowClick?.(row)}
                  className={`border-b border-ink-700/50 transition ${
                    onRowClick
                      ? "cursor-pointer hover:bg-ink-800/60"
                      : ""
                  }`}
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      {col.render
                        ? col.render(row)
                        : col.accessor
                        ? col.accessor(row)
                        : row[col.key] || "—"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-right font-mono text-[11px] text-fog-muted">
        {sorted.length} {sorted.length === 1 ? "record" : "records"}
      </p>
    </div>
  );
}
