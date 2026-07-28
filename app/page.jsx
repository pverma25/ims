import Link from "next/link";
import Hero3D from "@/components/Hero3D";

export default function Landing() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <Hero3D />

      {/* Brand */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-12">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-peri/15 border border-peri/30">
            <span className="h-3 w-3 rounded-full bg-peri shadow-glow" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">Orbit</span>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-fog-muted sm:inline">
            interns · mission control
          </span>
        </div>
        <Link href="/register" className="btn-ghost text-xs">
          New intern? Register
        </Link>
      </header>

      {/* Hero copy + portals */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100vh-88px)] max-w-6xl flex-col justify-end gap-10 px-6 pb-14 md:flex-row md:items-end md:justify-between md:px-12 md:pb-20">
        <div className="max-w-xl animate-rise">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-amber-signal">
            Every intern, in orbit
          </p>
          <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
            Run your internship
            <br />
            program like{" "}
            <span className="bg-gradient-to-r from-peri to-amber-signal bg-clip-text text-transparent">
              mission control.
            </span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-fog-muted md:text-base">
            Assign tasks with real deadlines, watch live countdowns, and review
            submissions the moment interns ship their work.
          </p>
        </div>

        <div className="grid w-full max-w-sm gap-4 animate-rise" style={{ animationDelay: "120ms" }}>
          <Link
            href="/login/intern"
            className="glass group rounded-2xl p-5 transition hover:border-mint/50 hover:shadow-glow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-mint">
                  Portal 01
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold">Intern sign-in</h2>
                <p className="mt-1 text-xs text-fog-muted">
                  See your tasks, deadlines, and submit work
                </p>
              </div>
              <span className="text-2xl text-mint transition group-hover:translate-x-1">→</span>
            </div>
          </Link>

          <Link
            href="/login/admin"
            className="glass group rounded-2xl p-5 transition hover:border-amber-signal/50 hover:shadow-glow-amber"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-amber-signal">
                  Portal 02
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold">Admin sign-in</h2>
                <p className="mt-1 text-xs text-fog-muted">
                  Assign tasks, set deadlines, review submissions
                </p>
              </div>
              <span className="text-2xl text-amber-signal transition group-hover:translate-x-1">→</span>
            </div>
          </Link>
        </div>
      </section>
    </main>
  );
}
