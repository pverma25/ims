"use client";

import { useEffect, useState } from "react";

function diff(deadline) {
  const ms = new Date(deadline) - new Date();
  if (ms <= 0) return { over: true, label: "Deadline passed" };
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (d > 0) return { over: false, urgent: d < 1, label: `${d}d ${h}h left` };
  if (h > 0) return { over: false, urgent: h < 12, label: `${h}h ${m}m left` };
  return { over: false, urgent: true, label: `${m}m left` };
}

export default function Countdown({ deadline, done }) {
  const [t, setT] = useState(() => diff(deadline));

  useEffect(() => {
    const id = setInterval(() => setT(diff(deadline)), 30000);
    return () => clearInterval(id);
  }, [deadline]);

  if (done)
    return <span className="font-mono text-[11px] text-mint">✓ delivered</span>;

  return (
    <span
      className={`font-mono text-[11px] ${
        t.over ? "text-coral" : t.urgent ? "text-amber-signal" : "text-fog-muted"
      }`}
    >
      ⏱ {t.label}
    </span>
  );
}
