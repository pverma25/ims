"use client";

import { useEffect, useState } from "react";
import MultiSelect from "@/components/MultiSelect";
import FilterBar from "@/components/FilterBar";

export default function AdminBroadcast() {
  const [broadcasts, setBroadcasts] = useState(null);
  const [interns, setInterns] = useState([]);
  const [message, setMessage] = useState("");
  const [recipientType, setRecipientType] = useState("ALL");
  const [selectedInterns, setSelectedInterns] = useState([]);
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");

  function load() {
    fetch("/api/broadcast").then((r) => r.json()).then((d) => setBroadcasts(d.broadcasts || []));
    fetch("/api/interns").then((r) => r.json()).then((d) => setInterns(d.interns || []));
  }

  useEffect(() => {
    load();
  }, []);

  async function send(e) {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    setSuccess("");
    try {
      const res = await fetch("/api/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          recipientType,
          recipients: recipientType === "SELECTED" ? selectedInterns : [],
        }),
      });
      if (res.ok) {
        setMessage("");
        setSelectedInterns([]);
        setSuccess("Broadcast sent successfully!");
        load();
        setTimeout(() => setSuccess(""), 3000);
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl animate-rise">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-signal">
        Communication
      </p>
      <h1 className="mt-1 font-display text-3xl font-semibold">
        Broadcast messages
      </h1>
      <p className="mt-2 text-sm text-fog-muted">
        Send a message to all interns or selected ones
      </p>

      {/* Compose */}
      <form onSubmit={send} className="mt-8 glass rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-base font-semibold">
          New broadcast
        </h2>
        <textarea
          className="field min-h-[100px] resize-y"
          placeholder="Type your message here..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="recipientType"
                value="ALL"
                checked={recipientType === "ALL"}
                onChange={() => setRecipientType("ALL")}
                className="accent-peri"
              />
              <span className="text-sm">All interns</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="recipientType"
                value="SELECTED"
                checked={recipientType === "SELECTED"}
                onChange={() => setRecipientType("SELECTED")}
                className="accent-peri"
              />
              <span className="text-sm">Selected interns</span>
            </label>
          </div>
        </div>
        {recipientType === "SELECTED" && (
          <MultiSelect
            options={interns}
            selected={selectedInterns}
            onChange={setSelectedInterns}
            placeholder="Select interns..."
          />
        )}
        {success && (
          <p className="rounded-xl border border-mint/40 bg-mint/10 px-4 py-3 text-xs text-mint">
            {success}
          </p>
        )}
        <button className="btn-primary" disabled={sending}>
          {sending ? "Sending..." : "Send broadcast"}
        </button>
      </form>

      {/* History */}
      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold mb-4">
          Sent broadcasts
        </h2>
        {!broadcasts ? (
          <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
            Loading...
          </p>
        ) : broadcasts.length === 0 ? (
          <p className="glass rounded-2xl p-6 text-sm text-fog-muted text-center">
            No broadcasts sent yet
          </p>
        ) : (
          <div className="space-y-3">
            {broadcasts.map((b) => (
              <div key={b._id} className="glass rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm">{b.message}</p>
                  <span className="shrink-0 rounded-full bg-ink-700 px-2.5 py-1 font-mono text-[10px] text-fog-muted">
                    {b.recipientType === "ALL"
                      ? "All interns"
                      : `${b.recipients?.length || 0} selected`}
                  </span>
                </div>
                <p className="mt-2 font-mono text-[11px] text-fog-muted">
                  {new Date(b.createdAt).toLocaleString("en-IN")} ·{" "}
                  {b.sentBy?.name || "Admin"}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
