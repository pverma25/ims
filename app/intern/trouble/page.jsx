"use client";

import { useEffect, useState } from "react";
import FilterBar from "@/components/FilterBar";

export default function InternTrouble() {
  const [troubles, setTroubles] = useState(null);
  const [type, setType] = useState("TROUBLE");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("ALL");

  function load() {
    fetch("/api/trouble").then((r) => r.json()).then((d) => setTroubles(d.troubles || []));
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/trouble", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, title, description }),
      });
      if (res.ok) {
        setTitle("");
        setDescription("");
        load();
      }
    } finally {
      setBusy(false);
    }
  }

  const filters = [
    { value: "ALL", label: "All" },
    { value: "TROUBLE", label: "Troubles" },
    { value: "LEAVE", label: "Leave requests" },
    { value: "OPEN", label: "Open" },
    { value: "RESOLVED", label: "Resolved" },
  ];

  const visible = (troubles || []).filter((t) => {
    if (filter === "ALL") return true;
    if (filter === "OPEN") return !t.isResolved;
    if (filter === "RESOLVED") return t.isResolved;
    return t.type === filter;
  });

  return (
    <div className="mx-auto max-w-4xl animate-rise">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-mint">
        Support
      </p>
      <h1 className="mt-1 font-display text-3xl font-semibold">
        Trouble / Leave
      </h1>
      <p className="mt-2 text-sm text-fog-muted">
        Report issues or request leave. Only you and the admin can see this.
      </p>

      <form
        onSubmit={submit}
        className="mt-8 glass rounded-2xl p-6 space-y-4"
      >
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="type"
              value="TROUBLE"
              checked={type === "TROUBLE"}
              onChange={() => setType("TROUBLE")}
              className="accent-coral"
            />
            <span className="text-sm">Report trouble</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="type"
              value="LEAVE"
              checked={type === "LEAVE"}
              onChange={() => setType("LEAVE")}
              className="accent-peri"
            />
            <span className="text-sm">Request leave</span>
          </label>
        </div>
        <input
          className="field"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          className="field min-h-[80px] resize-y"
          placeholder="Describe the issue or leave details..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <button className="btn-primary text-xs" disabled={busy}>
          {busy ? "Submitting..." : "Submit"}
        </button>
      </form>

      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold mb-4">
          Your reports
        </h2>
        <div className="mb-4">
          <FilterBar filters={filters} active={filter} onChange={setFilter} />
        </div>
        {!troubles ? (
          <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
            Loading...
          </p>
        ) : visible.length === 0 ? (
          <p className="glass rounded-2xl p-6 text-sm text-fog-muted text-center">
            No reports found
          </p>
        ) : (
          <div className="space-y-3">
            {visible.map((t) => (
              <div
                key={t._id}
                className={`glass rounded-2xl p-5 ${
                  t.isResolved ? "opacity-70" : ""
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                      t.type === "TROUBLE"
                        ? "bg-coral/15 text-coral"
                        : "bg-peri/15 text-peri"
                    }`}
                  >
                    {t.type}
                  </span>
                  {t.isResolved && (
                    <span className="rounded-full bg-mint/15 px-2.5 py-0.5 font-mono text-[10px] text-mint">
                      ✓ {t.adminResolvedTag || "Resolved"}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-base font-semibold">
                  {t.title}
                </h3>
                <p className="mt-1 text-sm text-fog-muted">{t.description}</p>
                <p className="mt-2 font-mono text-[11px] text-fog-muted">
                  {new Date(t.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
