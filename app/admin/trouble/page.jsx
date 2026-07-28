"use client";

import { useEffect, useState } from "react";
import FilterBar from "@/components/FilterBar";

export default function AdminTrouble() {
  const [troubles, setTroubles] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [resolving, setResolving] = useState(null);
  const [tag, setTag] = useState("Resolved");
  const [busy, setBusy] = useState(false);

  function load() {
    fetch("/api/trouble").then((r) => r.json()).then((d) => setTroubles(d.troubles || []));
  }

  useEffect(() => {
    load();
  }, []);

  const filters = [
    { value: "ALL", label: "All" },
    { value: "OPEN", label: "Open", count: (troubles || []).filter((t) => !t.isResolved).length },
    { value: "RESOLVED", label: "Resolved" },
    { value: "TROUBLE", label: "Troubles" },
    { value: "LEAVE", label: "Leave requests" },
  ];

  const visible = (troubles || []).filter((t) => {
    if (filter === "ALL") return true;
    if (filter === "OPEN") return !t.isResolved;
    if (filter === "RESOLVED") return t.isResolved;
    if (filter === "TROUBLE") return t.type === "TROUBLE";
    if (filter === "LEAVE") return t.type === "LEAVE";
    return true;
  });

  async function resolve(resolvedTag) {
    if (!resolving) return;
    setBusy(true);
    try {
      const res = await fetch("/api/trouble", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          troubleId: resolving._id,
          adminResolvedTag: resolvedTag,
        }),
      });
      const data = await res.json();
      if (data.emailSent === false) {
        alert("Warning: Update successful, but the email failed to send. Check your .env credentials.");
      }
      setResolving(null);
      load();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl animate-rise">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-signal">
        Support
      </p>
      <h1 className="mt-1 font-display text-3xl font-semibold">
        Trouble reports
      </h1>
      <p className="mt-2 text-sm text-fog-muted">
        Issues and leave requests from interns. Resolved items stay visible.
      </p>

      <div className="mt-6">
        <FilterBar filters={filters} active={filter} onChange={setFilter} />
      </div>

      <div className="mt-6 space-y-3">
        {!troubles ? (
          <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
            Loading...
          </p>
        ) : visible.length === 0 ? (
          <p className="glass rounded-2xl p-6 text-sm text-fog-muted text-center">
            No reports found
          </p>
        ) : (
          visible.map((t) => (
            <div
              key={t._id}
              className={`glass rounded-2xl p-5 ${
                t.isResolved ? "opacity-70" : ""
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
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
                  <div className="flex items-center gap-2 mb-2">
                    {t.intern?.profilePhoto ? (
                      <img
                        src={t.intern.profilePhoto}
                        alt={t.intern.name}
                        className="h-7 w-7 rounded-full object-cover"
                      />
                    ) : (
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-ink-700 font-display text-[10px] font-semibold">
                        {t.intern?.name?.[0]?.toUpperCase()}
                      </span>
                    )}
                    <span className="text-sm font-medium">
                      {t.intern?.name}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold">
                    {t.title}
                  </h3>
                  <p className="mt-1 text-sm text-fog-muted">
                    {t.description}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-fog-muted">
                    {new Date(t.createdAt).toLocaleString("en-IN")}
                    {t.resolvedAt && (
                      <>
                        {" "}
                        · Resolved:{" "}
                        {new Date(t.resolvedAt).toLocaleString("en-IN")}
                      </>
                    )}
                  </p>
                </div>
                {!t.isResolved && (
                  <button
                    className="btn-ghost text-xs shrink-0"
                    onClick={() => setResolving(t)}
                  >
                    Mark resolved
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Resolve modal */}
      {resolving && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="glass w-full max-w-md rounded-3xl p-6 animate-rise">
            <h2 className="font-display text-lg font-semibold">
              Resolve: {resolving.title}
            </h2>
            <p className="mt-1 text-sm text-fog-muted">
              by {resolving.intern?.name}
            </p>
            <div className="mt-4 space-y-3">
              {resolving.type === "TROUBLE" ? (
                <>
                  <input
                    className="field"
                    placeholder="Resolution tag (e.g. Resolved, Fixed, Approved)"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                  />
                  <div className="flex gap-3 mt-4">
                    <button
                      className="btn-primary flex-1 text-xs"
                      disabled={busy}
                      onClick={() => resolve(tag)}
                    >
                      {busy ? "Saving..." : "Mark as resolved"}
                    </button>
                    <button
                      className="btn-ghost text-xs"
                      onClick={() => setResolving(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex gap-3 mt-4">
                  <button
                    className="btn-primary flex-1 text-xs"
                    disabled={busy}
                    onClick={() => resolve("ACCEPTED")}
                  >
                    {busy ? "..." : "✓ Accept Leave"}
                  </button>
                  <button
                    className="flex-1 rounded-xl border border-coral/50 bg-coral/10 px-5 py-3 text-xs font-semibold text-coral transition hover:bg-coral/20"
                    disabled={busy}
                    onClick={() => resolve("REJECTED")}
                  >
                    {busy ? "..." : "✗ Reject Leave"}
                  </button>
                  <button
                    className="btn-ghost text-xs"
                    onClick={() => setResolving(null)}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
