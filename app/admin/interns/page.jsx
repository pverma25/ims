"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";

export default function AdminInterns() {
  const router = useRouter();
  const [interns, setInterns] = useState(null);
  const [customColumns, setCustomColumns] = useState([]);
  const [showAddCol, setShowAddCol] = useState(false);
  const [newColName, setNewColName] = useState("");
  const [addColBusy, setAddColBusy] = useState(false);

  function load() {
    fetch("/api/interns")
      .then((r) => r.json())
      .then((d) => {
        setInterns(d.interns || []);
        setCustomColumns(d.customColumns || []);
      });
  }

  useEffect(() => {
    load();
  }, []);

  async function addColumn(e) {
    e.preventDefault();
    if (!newColName.trim()) return;
    setAddColBusy(true);
    try {
      const res = await fetch("/api/custom-columns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newColName.trim() }),
      });
      if (res.ok) {
        setNewColName("");
        setShowAddCol(false);
        load();
      }
    } finally {
      setAddColBusy(false);
    }
  }

  async function deleteColumn(id) {
    if (!confirm("Delete this column?")) return;
    await fetch(`/api/custom-columns?id=${id}`, { method: "DELETE" });
    load();
  }

  const baseColumns = [
    {
      key: "name",
      label: "Name",
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.profilePhoto ? (
            <img
              src={row.profilePhoto}
              alt={row.name}
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : (
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink-700 font-display text-xs font-semibold">
              {row.name?.[0]?.toUpperCase()}
            </span>
          )}
          <span className="font-medium text-peri">{row.name}</span>
        </div>
      ),
    },
    { key: "college", label: "College" },
    { key: "reference", label: "Reference" },
    { key: "branch", label: "Branch" },
    { key: "mobileNo", label: "Mobile No" },
    { key: "areaOfInterest", label: "Area of Interest" },
    {
      key: "startingDate",
      label: "Start Date",
      accessor: (row) =>
        row.startingDate
          ? new Date(row.startingDate).toLocaleDateString("en-IN")
          : "—",
    },
    {
      key: "endingDate",
      label: "End Date",
      accessor: (row) =>
        row.endingDate
          ? new Date(row.endingDate).toLocaleDateString("en-IN")
          : "—",
    },
    {
      key: "stats",
      label: "Progress",
      sortable: false,
      render: (row) => {
        const pct = row.stats?.percentage || 0;
        return (
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-ink-700">
              <div
                className="h-full rounded-full bg-gradient-to-r from-peri to-mint transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="font-mono text-[11px] text-mint">{pct}%</span>
          </div>
        );
      },
    },
  ];

  // Add custom columns
  const dynamicColumns = customColumns.map((col) => ({
    key: `custom_${col.key}`,
    label: col.name,
    accessor: (row) => row.customFields?.[col.key] || "—",
    render: (row) => (
      <div className="flex items-center gap-2">
        <span>{row.customFields?.[col.key] || "—"}</span>
      </div>
    ),
  }));

  const allColumns = [...baseColumns, ...dynamicColumns];

  return (
    <div className="mx-auto max-w-full animate-rise">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-signal">
            Roster
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold">
            All interns
          </h1>
          <p className="mt-1 text-sm text-fog-muted">
            Click any intern name to view their full profile, tasks, and
            performance
          </p>
        </div>
        <div className="flex gap-3">
          <button
            className="btn-ghost text-xs"
            onClick={() => setShowAddCol(true)}
          >
            + Add column
          </button>
          {customColumns.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {customColumns.map((col) => (
                <span
                  key={col._id}
                  className="flex items-center gap-1 rounded-full bg-ink-700 px-2.5 py-1 text-[10px] text-fog-muted"
                >
                  {col.name}
                  <button
                    onClick={() => deleteColumn(col._id)}
                    className="text-coral hover:text-coral/80 ml-1"
                    title="Remove column"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {!interns ? (
        <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
          Loading roster...
        </p>
      ) : (
        <DataTable
          columns={allColumns}
          data={interns}
          onRowClick={(row) => router.push(`/admin/interns/${row._id}`)}
          searchPlaceholder="Search by name, college, or email..."
        />
      )}

      {showAddCol && (
        <Modal
          title="Add custom column"
          subtitle="Add a new column to the interns table"
          onClose={() => setShowAddCol(false)}
        >
          <form onSubmit={addColumn} className="space-y-4">
            <input
              className="field"
              placeholder="Column name (e.g. Laptop Serial No)"
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              required
            />
            <button className="btn-primary w-full" disabled={addColBusy}>
              {addColBusy ? "Adding..." : "Add column"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
