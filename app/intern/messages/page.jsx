"use client";

import { useEffect, useState } from "react";

export default function InternMessages() {
  const [broadcasts, setBroadcasts] = useState(null);

  useEffect(() => {
    fetch("/api/broadcast").then((r) => r.json()).then((d) => setBroadcasts(d.broadcasts || []));
  }, []);

  return (
    <div className="mx-auto max-w-4xl animate-rise">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-mint">
        Communication
      </p>
      <h1 className="mt-1 font-display text-3xl font-semibold">Messages</h1>
      <p className="mt-2 text-sm text-fog-muted">
        Broadcast messages from your admin
      </p>

      <div className="mt-8 space-y-3">
        {!broadcasts ? (
          <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
            Loading...
          </p>
        ) : broadcasts.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="font-display text-lg">No messages yet</p>
            <p className="mt-1 text-sm text-fog-muted">
              When your admin sends a broadcast, it will appear here.
            </p>
          </div>
        ) : (
          broadcasts.map((b) => (
            <div key={b._id} className="glass rounded-2xl p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-signal/15 font-display text-xs text-amber-signal mt-0.5">
                  📢
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{b.message}</p>
                  <div className="mt-2 flex items-center gap-3 font-mono text-[11px] text-fog-muted">
                    <span>{b.sentBy?.name || "Admin"}</span>
                    <span>·</span>
                    <span>
                      {new Date(b.createdAt).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
