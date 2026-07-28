"use client";

import { useEffect, useState } from "react";
import FilterBar from "@/components/FilterBar";
import Modal from "@/components/Modal";

export default function AdminGatePass() {
  const [passes, setPasses] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [respondModal, setRespondModal] = useState(null);
  const [remark, setRemark] = useState("");
  const [notificationMethod, setNotificationMethod] = useState("WHATSAPP");
  const [busy, setBusy] = useState(false);
  const [selectedPasses, setSelectedPasses] = useState(new Set());
  const [bulkModal, setBulkModal] = useState(false);

  function load() {
    fetch("/api/gate-pass").then((r) => r.json()).then((d) => setPasses(d.passes || []));
  }

  useEffect(() => {
    load();
  }, []);

  const filters = [
    { value: "ALL", label: "All" },
    { value: "PENDING", label: "Pending", count: (passes || []).filter((p) => p.status === "PENDING").length },
    { value: "ACCEPTED", label: "Accepted" },
    { value: "REJECTED", label: "Rejected" },
  ];

  const visible = (passes || []).filter(
    (p) => filter === "ALL" || p.status === filter
  );

  async function respond(status) {
    if (!respondModal) return;
    setBusy(true);
    try {
      const res = await fetch("/api/gate-pass", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passId: respondModal._id,
          status,
          adminRemark: remark,
          notificationMethod,
        }),
      });
      const data = await res.json();
      
      let usedFallback = false;
      if (["EMAIL", "BOTH"].includes(notificationMethod) && data.emailSent === false) {
        const fallback = confirm("Warning: Email failed to send (check your .env credentials). Do you want to notify them via WhatsApp instead?");
        if (fallback && data.whatsappUrl) {
          window.open(data.whatsappUrl, "_blank");
          usedFallback = true;
        }
      }

      if (!usedFallback && data.whatsappUrl && ["WHATSAPP", "BOTH"].includes(notificationMethod)) {
        window.open(data.whatsappUrl, "_blank");
      }
      
      setRespondModal(null);
      setRemark("");
      load();
    } finally {
      setBusy(false);
    }
  }

  function toggleSelect(id, checked) {
    const next = new Set(selectedPasses);
    if (checked) next.add(id);
    else next.delete(id);
    setSelectedPasses(next);
  }

  async function bulkRespond(status) {
    setBusy(true);
    let failures = 0;
    try {
      await Promise.all(
        Array.from(selectedPasses).map(async (passId) => {
          const res = await fetch("/api/gate-pass", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              passId,
              status,
              adminRemark: remark,
              notificationMethod: "EMAIL",
            }),
          });
          const data = await res.json();
          if (data.emailSent === false) failures++;
        })
      );
      if (failures > 0) {
        alert(`Warning: ${failures} emails failed to send. Check your .env credentials.`);
      }
      setBulkModal(false);
      setRemark("");
      setSelectedPasses(new Set());
      load();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl animate-rise">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-signal">
        Approvals
      </p>
      <h1 className="mt-1 font-display text-3xl font-semibold">
        Gate pass requests
      </h1>
      <p className="mt-2 text-sm text-fog-muted">
        Interns must request 24 hours prior. Flagged requests need a direct call.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <FilterBar filters={filters} active={filter} onChange={setFilter} />
        {selectedPasses.size > 0 && (
          <button
            onClick={() => setBulkModal(true)}
            className="btn-primary"
          >
            Manage {selectedPasses.size} Selected
          </button>
        )}
      </div>

      <div className="mt-6 space-y-3">
        {!passes ? (
          <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
            Loading...
          </p>
        ) : visible.length === 0 ? (
          <p className="glass rounded-2xl p-6 text-sm text-fog-muted text-center">
            No gate pass requests found
          </p>
        ) : (
          visible.map((p) => (
            <div
              key={p._id}
              className={`glass rounded-2xl p-5 ${
                p.isLessThan24Hours && p.status === "PENDING"
                  ? "border-coral/40"
                  : ""
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-4">
                  {p.status === "PENDING" && (
                    <input
                      type="checkbox"
                      className="mt-1 h-5 w-5 shrink-0 rounded border-ink-600 bg-ink-800 accent-mint cursor-pointer"
                      checked={selectedPasses.has(p._id)}
                      onChange={(e) => toggleSelect(p._id, e.target.checked)}
                    />
                  )}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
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
                      <span className="rounded-full bg-coral/15 px-2.5 py-0.5 font-mono text-[10px] text-coral">
                        ⚠ &lt; 24 hours
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    {p.intern?.profilePhoto ? (
                      <img
                        src={p.intern.profilePhoto}
                        alt={p.intern.name}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-ink-700 font-display text-xs font-semibold">
                        {p.intern?.name?.[0]?.toUpperCase()}
                      </span>
                    )}
                    <div>
                      <p className="font-medium text-sm">
                        {p.intern?.name}
                      </p>
                      <p className="text-xs text-fog-muted">
                        {p.intern?.mobileNo || "No mobile"}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-sm">{p.reason}</p>
                  <p className="mt-1 font-mono text-[11px] text-fog-muted">
                    Pass for:{" "}
                    {new Date(p.requestDate).toLocaleString("en-IN")} ·
                    Requested:{" "}
                    {new Date(p.createdAt).toLocaleString("en-IN")}
                  </p>
                  {p.adminRemark && (
                    <p className="mt-2 text-xs text-amber-signal">
                      Admin remark: <span className="text-fog">{p.adminRemark}</span>
                    </p>
                  )}
                  </div>
                </div>
                {p.status === "PENDING" && (
                  <button
                    className="btn-ghost text-xs shrink-0"
                    onClick={() => setRespondModal(p)}
                  >
                    Respond
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {respondModal && (
        <Modal
          title="Respond to gate pass"
          subtitle={`${respondModal.intern?.name} — ${new Date(respondModal.requestDate).toLocaleDateString("en-IN")}`}
          onClose={() => {
            setRespondModal(null);
            setRemark("");
          }}
        >
          <div className="space-y-4">
            {respondModal.isLessThan24Hours && (
              <div className="rounded-xl border border-coral/40 bg-coral/10 px-4 py-3 text-xs text-coral">
                ⚠ This request is less than 24 hours prior. Accept only if the
                intern called you directly.
              </div>
            )}
            <p className="text-sm">
              <strong>Reason:</strong> {respondModal.reason}
            </p>
            <textarea
              className="field min-h-[60px] resize-y"
              placeholder="Admin remark (optional)"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
            
            <label className="block mt-4">
              <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                Notification Method
              </span>
              <select
                className="field"
                value={notificationMethod}
                onChange={(e) => setNotificationMethod(e.target.value)}
              >
                <option value="WHATSAPP">WhatsApp Only</option>
                <option value="EMAIL">Email Only</option>
                <option value="BOTH">Both WhatsApp & Email</option>
              </select>
            </label>

            <div className="flex gap-3 pt-2">
              <button
                className="btn-primary flex-1 text-xs"
                disabled={busy}
                onClick={() => respond("ACCEPTED")}
              >
                ✓ Accept
              </button>
              <button
                className="flex-1 rounded-xl border border-coral/50 bg-coral/10 px-5 py-3 text-xs font-semibold text-coral transition hover:bg-coral/20"
                disabled={busy}
                onClick={() => respond("REJECTED")}
              >
                ✗ Reject
              </button>
            </div>
          </div>
        </Modal>
      )}

      {bulkModal && (
        <Modal
          title={`Bulk respond to ${selectedPasses.size} requests`}
          subtitle="For bulk actions, you can only choose EMAIL. For WhatsApp notifications, please respond individually."
          onClose={() => {
            setBulkModal(false);
            setRemark("");
          }}
        >
          <div className="space-y-4 mt-2">
            <textarea
              className="field min-h-[60px] resize-y"
              placeholder="Shared admin remark (optional)"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
            
            <div className="flex gap-3 pt-2">
              <button
                className="btn-primary flex-1 text-xs"
                disabled={busy}
                onClick={() => bulkRespond("ACCEPTED")}
              >
                ✓ Accept Selected
              </button>
              <button
                className="flex-1 rounded-xl border border-coral/50 bg-coral/10 px-5 py-3 text-xs font-semibold text-coral transition hover:bg-coral/20"
                disabled={busy}
                onClick={() => bulkRespond("REJECTED")}
              >
                ✗ Reject Selected
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
