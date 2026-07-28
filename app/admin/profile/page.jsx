"use client";

import { useEffect, useState } from "react";

export default function AdminProfile() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    email: "",
    currentPassword: "",
    password: "",
    confirmPassword: "",
  });
  const [status, setStatus] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const res = await fetch("/api/auth/me");
    const result = await res.json();
    setUser(result.user);
    if (result.user) {
      setForm((prev) => ({ ...prev, email: result.user.email || "" }));
    }
  }

  function setField(field) {
    return (event) =>
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus(null);

    if (!form.currentPassword.trim()) {
      setStatus({ type: "error", message: "Current password is required." });
      return;
    }

    if (form.password && form.password !== form.confirmPassword) {
      setStatus({ type: "error", message: "New passwords do not match." });
      return;
    }

    const payload = { currentPassword: form.currentPassword };
    if (form.email && form.email !== user?.email) payload.email = form.email;
    if (form.password) payload.password = form.password;

    if (!payload.email && !payload.password) {
      setStatus({ type: "error", message: "No changes to save." });
      return;
    }

    const res = await fetch("/api/auth/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();

    if (!res.ok) {
      setStatus({
        type: "error",
        message: result.error || "Unable to update login details.",
      });
      return;
    }

    setStatus({ type: "success", message: "Login details updated successfully." });
    setForm((prev) => ({
      ...prev,
      currentPassword: "",
      password: "",
      confirmPassword: "",
      email: result.user?.email || prev.email,
    }));
    await loadProfile();
  }

  if (!user)
    return (
      <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
        Loading profile...
      </p>
    );

  return (
    <div className="mx-auto max-w-4xl animate-rise">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-signal">
        Admin profile
      </p>

      <div className="mt-4 glass rounded-2xl p-6">
        <h1 className="font-display text-3xl font-semibold">{user.name}</h1>
        <p className="mt-1 text-sm text-fog-muted">{user.email}</p>
        <p className="mt-4 text-sm text-fog-muted">
          Update your login email or password below. Your current password is required to save.
        </p>
      </div>

      <div className="mt-6 glass rounded-[2rem] border border-white/10 p-6 shadow-[0_24px_80px_-40px_rgba(93,111,224,0.85)]">
        <h2 className="font-display text-lg font-semibold mb-4">
          Update login details
        </h2>
        {status?.message && (
          <div
            className={`mb-4 rounded-2xl px-4 py-3 text-sm ${
              status.type === "success"
                ? "bg-mint/10 text-mint"
                : "bg-coral/10 text-coral"
            }`}
          >
            {status.message}
          </div>
        )}
        <form onSubmit={handleSubmit} className="grid gap-6">
          <div className="grid gap-2">
            <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
              Email address
            </label>
            <input
              type="email"
              value={form.email}
              onChange={setField("email")}
              className="input"
              required
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                New password
              </label>
              <input
                type="password"
                value={form.password}
                onChange={setField("password")}
                className="input"
                placeholder="Leave blank to keep current password"
              />
            </div>

            <div className="grid gap-2">
              <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                Confirm new password
              </label>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={setField("confirmPassword")}
                className="input"
                placeholder="Repeat new password"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
              Current password
            </label>
            <input
              type="password"
              value={form.currentPassword}
              onChange={setField("currentPassword")}
              className="input"
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            Save changes
          </button>
        </form>
      </div>
    </div>
  );
}
