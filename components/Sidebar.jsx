"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const NAVS = {
  ADMIN: [
    { href: "/admin", label: "Dashboard", icon: "◫" },
    { href: "/admin/interns", label: "Interns", icon: "◉" },
    { href: "/admin/tasks", label: "Tasks", icon: "☑" },
    { href: "/admin/projects", label: "Projects", icon: "◈" },
    { href: "/admin/broadcast", label: "Broadcast", icon: "◇" },
    { href: "/admin/gate-pass", label: "Gate Pass", icon: "⊞" },
    { href: "/admin/profile", label: "Profile", icon: "◉" },
    { href: "/admin/trouble", label: "Troubles", icon: "⚑" },
  ],
  INTERN: [
    { href: "/intern", label: "Dashboard", icon: "◫" },
    { href: "/intern/tasks", label: "My Tasks", icon: "☑" },
    { href: "/intern/profile", label: "Profile", icon: "◉" },
    { href: "/intern/gate-pass", label: "Gate Pass", icon: "⊞" },
    { href: "/intern/trouble", label: "Trouble / Leave", icon: "⚑" },
    { href: "/intern/messages", label: "Messages", icon: "◇" },
  ],
};

export default function Sidebar({ role }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => {});
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const nav = NAVS[role];
  const accent = role === "ADMIN" ? "text-amber-signal" : "text-mint";

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-ink-700 px-4 py-3 md:hidden">
        <span className="font-display font-semibold">Orbit</span>
        <button
          className="btn-ghost px-3 py-1.5 text-xs"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <aside
        className={`${
          open ? "block" : "hidden"
        } border-b border-ink-700 md:flex md:min-h-screen md:w-64 md:flex-col md:border-b-0 md:border-r`}
      >
        <div className="hidden items-center gap-2.5 px-6 py-6 md:flex">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-peri/15 border border-peri/30">
            <span className="h-3 w-3 rounded-full bg-peri" />
          </span>
          <div>
            <p className="font-display text-base font-semibold leading-none">
              Orbit
            </p>
            <p
              className={`mt-1 font-mono text-[9px] uppercase tracking-[0.25em] ${accent}`}
            >
              {role === "ADMIN" ? "Admin console" : "Intern deck"}
            </p>
          </div>
        </div>

        <nav className="flex flex-col gap-0.5 px-3 py-3 md:py-2">
          {nav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== `/${role.toLowerCase()}` &&
                pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition ${
                  active
                    ? "bg-ink-700 text-fog font-medium"
                    : "text-fog-muted hover:bg-ink-800 hover:text-fog"
                }`}
              >
                <span className={active ? accent : ""}>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-ink-700 px-4 py-4">
          {user && (
            <div className="mb-3 flex items-center gap-3 px-2">
              {user.profilePhoto ? (
                <img
                  src={user.profilePhoto}
                  alt={user.name}
                  className="h-9 w-9 rounded-full object-cover"
                />
              ) : (
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink-700 font-display text-sm font-semibold">
                  {user.name?.[0]?.toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="truncate text-xs text-fog-muted">{user.email}</p>
              </div>
            </div>
          )}
          <button onClick={logout} className="btn-ghost w-full text-xs">
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
