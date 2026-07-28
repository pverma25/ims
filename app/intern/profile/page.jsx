"use client";

import { useEffect, useState } from "react";
import PercentageRing from "@/components/PercentageRing";

export default function InternProfile() {
  const [data, setData] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user);
        if (d.user?._id) {
          fetch(`/api/interns/${d.user._id}`)
            .then((r) => r.json())
            .then(setData);
        }
      });
  }, []);

  if (!user || !data)
    return (
      <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
        Loading profile...
      </p>
    );

  const { intern, tasks, projects, stats } = data;

  return (
    <div className="mx-auto max-w-4xl animate-rise">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-mint">
        Profile
      </p>

      {/* Header */}
      <div className="mt-4 glass rounded-2xl p-6 flex flex-wrap items-center gap-6">
        {intern?.profilePhoto ? (
          <img
            src={intern.profilePhoto}
            alt={intern.name}
            className="h-20 w-20 rounded-2xl object-cover"
          />
        ) : (
          <span className="grid h-20 w-20 place-items-center rounded-2xl bg-ink-700 font-display text-3xl font-semibold">
            {intern?.name?.[0]?.toUpperCase()}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-3xl font-semibold">
            {intern?.name}
          </h1>
          <p className="mt-1 text-sm text-fog-muted">{intern?.email}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {intern?.department && (
              <span className="rounded-full bg-peri/10 px-3 py-1 text-xs text-peri">
                {intern.department}
              </span>
            )}
            {intern?.branch && (
              <span className="rounded-full bg-mint/10 px-3 py-1 text-xs text-mint">
                {intern.branch}
              </span>
            )}
            {intern?.areaOfInterest && (
              <span className="rounded-full bg-amber-signal/10 px-3 py-1 text-xs text-amber-signal">
                {intern.areaOfInterest}
              </span>
            )}
          </div>
        </div>
        <PercentageRing percentage={stats?.percentage || 0} size={90} />
      </div>

      {/* Work info */}
      <div className="mt-6 glass rounded-2xl p-6">
        <h2 className="font-display text-lg font-semibold mb-4">
          Work profile
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["College", intern?.college],
            ["Branch", intern?.branch],
            ["Department", intern?.department],
            ["Reference", intern?.reference],
            ["Mobile No", intern?.mobileNo],
            ["Area of Interest", intern?.areaOfInterest],
            [
              "Starting Date",
              intern?.startingDate
                ? new Date(intern.startingDate).toLocaleDateString("en-IN")
                : null,
            ],
            [
              "Ending Date",
              intern?.endingDate
                ? new Date(intern.endingDate).toLocaleDateString("en-IN")
                : null,
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                {label}
              </p>
              <p className="mt-1 text-sm font-medium">{value || "—"}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Projects */}
      {projects?.length > 0 && (
        <div className="mt-6 glass rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold mb-3">
            Projects
          </h2>
          <div className="flex flex-wrap gap-2">
            {projects.map((p) => (
              <span
                key={p._id}
                className="rounded-full bg-peri/10 border border-peri/20 px-3 py-1.5 text-xs text-peri"
              >
                {p.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Tasks summary */}
      <div className="mt-6 glass rounded-2xl p-6">
        <h2 className="font-display text-lg font-semibold mb-4">
          All assigned tasks
        </h2>
        {tasks?.length === 0 ? (
          <p className="text-sm text-fog-muted">No tasks assigned yet</p>
        ) : (
          <div className="space-y-2">
            {tasks?.map((t) => (
              <div
                key={t._id}
                className="flex items-center justify-between rounded-xl bg-ink-800/60 px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                      t.myStatus === "COMPLETED"
                        ? "bg-mint"
                        : t.isOverdue
                        ? "bg-coral"
                        : t.myStatus === "SUBMITTED"
                        ? "bg-amber-signal"
                        : "bg-peri"
                    }`}
                  />
                  <span className="text-sm truncate">{t.title}</span>
                  {t.project && (
                    <span className="font-mono text-[10px] text-peri/60">
                      {t.project.name}
                    </span>
                  )}
                </div>
                <span className="font-mono text-[11px] text-fog-muted shrink-0 ml-2">
                  {t.myStatus}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
