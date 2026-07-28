"use client";

import { useEffect, useState } from "react";
import FilterBar from "@/components/FilterBar";

export default function InternGatePass() {
  const [passes, setPasses] = useState(null);
  const [requestDate, setRequestDate] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [warning, setWarning] = useState("");
  const [filter, setFilter] = useState("ALL");

  function load() {
    fetch("/api/gate-pass").then((r) => r.json()).then((d) => setPasses(d.passes || []));
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (!requestDate || !reason.trim()) return;
    setBusy(true);
    setWarning("");
    try {
      const res = await fetch("/api/gate-pass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestDate, reason }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.warning) setWarning(data.warning);
        setRequestDate("");
        setReason("");
        load();
      }
    } finally {
      setBusy(false);
    }
  }

  const filters = [
    { value: "ALL", label: "All" },
    { value: "PENDING", label: "Pending" },
    { value: "ACCEPTED", label: "Accepted" },
    { value: "REJECTED", label: "Rejected" },
  ];

  const visible = (passes || []).filter(
    (p) => filter === "ALL" || p.status === filter
  );

  return (
    <div className="mx-auto max-w-4xl animate-rise">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-mint">
        Gate pass
      </p>
      <h1 className="mt-1 font-display text-3xl font-semibold">
        Request gate pass
      </h1>
      <p className="mt-2 text-sm text-fog-muted">
        Request at least 24 hours in advance. Late requests require a direct
        call to admin.
      </p>

      <form
        onSubmit={submit}
        className="mt-8 glass rounded-2xl p-6 space-y-4"
      >
        <label className="block">
          <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
            Pass needed for
          </span>
          <input
            className="field"
            type="datetime-local"
            value={requestDate}
            onChange={(e) => setRequestDate(e.target.value)}
            required
          />
        </label>
        <textarea
          className="field min-h-[60px] resize-y"
          placeholder="Reason for gate pass..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
        />
        {warning && (
          <div className="rounded-xl border border-coral/40 bg-coral/10 px-4 py-3 text-xs text-coral">
            ⚠ {warning}
          </div>
        )}
        <button className="btn-primary text-xs" disabled={busy}>
          {busy ? "Requesting..." : "Request gate pass"}
        </button>
      </form>

      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold mb-4">
          Your requests
        </h2>
        <div className="mb-4">
          <FilterBar filters={filters} active={filter} onChange={setFilter} />
        </div>
        {!passes ? (
          <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
            Loading...
          </p>
        ) : visible.length === 0 ? (
          <p className="glass rounded-2xl p-6 text-sm text-fog-muted text-center">
            No gate pass requests
          </p>
        ) : (
          <div className="space-y-3">
            {visible.map((p) => (
              <div
                key={p._id}
                className={`glass rounded-2xl p-5 ${
                  p.isLessThan24Hours ? "border-coral/30" : ""
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                      p.status === "PENDING"
                        ? "bg-amber-signal/15 text-amber-signal"
                        : p.status === "ACCEPTED"
                        ? "bg-mint/15 text-mint"
                        : "bg-coral/15 text-coral"
                    }`}
                  >
                    {p.status}
                  </span>
                  {p.isLessThan24Hours && (
                    <span className="font-mono text-[10px] text-coral">
                      ⚠ &lt; 24hr
                    </span>
                  )}
                </div>
                <p className="text-sm">{p.reason}</p>
                <p className="mt-2 font-mono text-[11px] text-fog-muted">
                  Pass for:{" "}
                  {new Date(p.requestDate).toLocaleString("en-IN")}
                </p>
                {p.adminRemark && (
                  <p className="mt-2 text-xs text-amber-signal">
                    Admin remark:{" "}
                    <span className="text-fog">{p.adminRemark}</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
