export default function StatCard({ label, value, hint, accent = "text-fog" }) {
  return (
    <div className="glass rounded-2xl p-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">{label}</p>
      <p className={`mt-2 font-display text-3xl font-semibold ${accent}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-fog-muted">{hint}</p>}
    </div>
  );
}
