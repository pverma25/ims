"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AuthForm({ mode, role }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
    college: "",
    reference: "",
    branch: "",
    mobileNo: "",
    areaOfInterest: "",
    startingDate: "",
    endingDate: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isAdmin = role === "ADMIN";
  const accent = isAdmin ? "text-amber-signal" : "text-mint";
  const isRegister = mode === "register";

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const url = isRegister ? "/api/auth/register" : "/api/auth/login";
      const body = isRegister
        ? form
        : { email: form.email, password: form.password, role };
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }
      router.push(data.role === "ADMIN" ? "/admin" : "/intern");
      router.refresh();
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-8">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(circle at 30% 20%, rgba(93,111,224,.18), transparent 50%), radial-gradient(circle at 75% 80%, rgba(255,180,84,.09), transparent 50%)",
        }}
      />
      <div className="glass relative z-10 w-full max-w-lg rounded-3xl p-8 animate-rise">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs text-fog-muted hover:text-fog"
        >
          ← Back to home
        </Link>
        <p
          className={`font-mono text-[10px] uppercase tracking-[0.3em] ${accent}`}
        >
          {isAdmin ? "Admin portal" : "Intern portal"}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold">
          {isRegister ? "Create your intern account" : "Welcome back"}
        </h1>
        <p className="mt-1 text-sm text-fog-muted">
          {isRegister
            ? "Fill in your details to get started."
            : isAdmin
            ? "Sign in to manage your interns."
            : "Sign in to view your tasks and deadlines."}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-3">
          {isRegister && (
            <>
              <input
                className="field"
                placeholder="Full name *"
                value={form.name}
                onChange={set("name")}
                required
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className="field"
                  placeholder="College"
                  value={form.college}
                  onChange={set("college")}
                />
                <input
                  className="field"
                  placeholder="Branch (e.g. CSE)"
                  value={form.branch}
                  onChange={set("branch")}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className="field"
                  placeholder="Mobile number"
                  value={form.mobileNo}
                  onChange={set("mobileNo")}
                  type="tel"
                />
                <input
                  className="field"
                  placeholder="Reference"
                  value={form.reference}
                  onChange={set("reference")}
                />
              </div>
              <input
                className="field"
                placeholder="Area of Interest (e.g. Web Dev, ML)"
                value={form.areaOfInterest}
                onChange={set("areaOfInterest")}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                    Starting date
                  </span>
                  <input
                    className="field"
                    type="date"
                    value={form.startingDate}
                    onChange={set("startingDate")}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                    Ending date
                  </span>
                  <input
                    className="field"
                    type="date"
                    value={form.endingDate}
                    onChange={set("endingDate")}
                  />
                </label>
              </div>
              <input
                className="field"
                placeholder="Department (e.g. Engineering)"
                value={form.department}
                onChange={set("department")}
              />
            </>
          )}
          <input
            className="field"
            type="email"
            placeholder="Email address *"
            value={form.email}
            onChange={set("email")}
            required
          />
          <input
            className="field"
            type="password"
            placeholder="Password *"
            value={form.password}
            onChange={set("password")}
            required
            minLength={6}
          />

          {error && (
            <p className="rounded-xl border border-coral/40 bg-coral/10 px-4 py-3 text-xs text-coral">
              {error}
            </p>
          )}

          <button
            className={isAdmin ? "btn-amber w-full" : "btn-primary w-full"}
            disabled={busy}
          >
            {busy
              ? "One moment..."
              : isRegister
              ? "Create account"
              : "Sign in"}
          </button>
        </form>

        {!isAdmin && (
          <p className="mt-5 text-center text-xs text-fog-muted">
            {isRegister ? (
              <>
                Already registered?{" "}
                <Link
                  href="/login/intern"
                  className="text-peri hover:underline"
                >
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New here?{" "}
                <Link href="/register" className="text-peri hover:underline">
                  Create an intern account
                </Link>
              </>
            )}
          </p>
        )}
      </div>
    </main>
  );
}
