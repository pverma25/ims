"use client";

export default function Modal({ title, subtitle, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50  bg-ink-950/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="flex min-h-screen items-center justify-center p-4 sm:p-8"
        onClick={onClose}
      >
        <div
          className="glass w-full max-w-3xl rounded-[2rem] p-6 sm:p-10 shadow-2xl animate-rise my-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-6 flex items-start justify-between gap-4 border-b border-ink-700/50 pb-6">
            <div>
              <h2 className="font-display text-3xl font-semibold">{title}</h2>
              {subtitle && <p className="mt-2 text-sm text-fog-muted">{subtitle}</p>}
            </div>
            <button onClick={onClose} className="btn-ghost rounded-full h-12 w-12 flex items-center justify-center shrink-0 bg-ink-800/50 hover:bg-ink-700/50 text-lg transition" aria-label="Close dialog">
              ✕
            </button>
          </div>
          <div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
