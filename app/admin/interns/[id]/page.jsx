"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PercentageRing from "@/components/PercentageRing";
import StatusBadge from "@/components/StatusBadge";
import Modal from "@/components/Modal";

export default function AdminInternDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [remarkModal, setRemarkModal] = useState(null);
  const [remarkText, setRemarkText] = useState("");
  const [overallRemark, setOverallRemark] = useState("");
  const [saving, setSaving] = useState(false);

  function load() {
    fetch(`/api/interns/${id}`)
      .then((r) => r.json())
      .then(setData);
  }

  useEffect(() => {
    load();
  }, [id]);

  if (!data || !data.intern)
    return (
      <p className="animate-pulseSoft font-mono text-xs text-fog-muted">
        Loading intern profile...
      </p>
    );

  const { intern, tasks, projects, stats, weeklyStatus } = data;

  async function addRemark(taskId) {
    if (!remarkText.trim()) return;
    setSaving(true);
    await fetch("/api/remarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, text: remarkText }),
    });
    setRemarkText("");
    setRemarkModal(null);
    setSaving(false);
    load();
  }

  async function saveOverallRemark(taskId) {
    setSaving(true);
    await fetch("/api/remarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, overallRemark }),
    });
    setSaving(false);
    load();
  }

  function openWhatsApp() {
    const phone = intern.mobileNo?.replace(/[^0-9]/g, "");
    if (!phone) {
      alert("This intern has no mobile number on file.");
      return;
    }
    // Open PDF report in new tab for printing
    const pdfUrl = `${window.location.origin}/api/interns/${id}/pdf`;
    const message = `Hi ${intern.name}, here is your performance report from Orbit IMS: ${pdfUrl}`;
    window.open(
      `https://wa.me/91${phone}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  }

  function downloadPdf() {
    window.open(`/api/interns/${id}/pdf`, "_blank");
  }

  return (
    <div className="mx-auto max-w-5xl animate-rise">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          {intern.profilePhoto ? (
            <img
              src={intern.profilePhoto}
              alt={intern.name}
              className="h-16 w-16 rounded-2xl object-cover"
            />
          ) : (
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-ink-700 font-display text-2xl font-semibold">
              {intern.name?.[0]?.toUpperCase()}
            </span>
          )}
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-3xl font-semibold">
                {intern.name}
              </h1>
              <span className="rounded-full bg-mint/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-mint">
                Intern
              </span>
            </div>
            <p className="mt-1 text-sm text-fog-muted">
              {intern.email} · {intern.mobileNo || "No mobile"}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={downloadPdf} className="btn-ghost text-xs">
            📄 View report
          </button>
          <button onClick={openWhatsApp} className="btn-primary text-xs">
            💬 WhatsApp report
          </button>
        </div>
      </div>

      {/* Profile info */}
      <section className="glass rounded-2xl p-6 mb-6">
        <h2 className="font-display text-lg font-semibold mb-4">
          Work profile
        </h2>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[
            ["College", intern.college],
            ["Branch", intern.branch],
            ["Department", intern.department],
            ["Reference", intern.reference],
            ["Area of Interest", intern.areaOfInterest],
            [
              "Starting Date",
              intern.startingDate
                ? new Date(intern.startingDate).toLocaleDateString("en-IN")
                : "—",
            ],
            [
              "Ending Date",
              intern.endingDate
                ? new Date(intern.endingDate).toLocaleDateString("en-IN")
                : "—",
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                {label}
              </p>
              <p className="mt-1 text-sm font-medium">{value || "—"}</p>
            </div>
          ))}
          {intern.customFields &&
            Object.entries(intern.customFields).map(([key, value]) => (
              <div key={key}>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                  {key}
                </p>
                <p className="mt-1 text-sm font-medium">{value || "—"}</p>
              </div>
            ))}
        </div>
      </section>

      {/* Stats + Projects */}
      <div className="grid gap-6 sm:grid-cols-2 mb-6">
        <div className="glass rounded-2xl p-6 flex items-center gap-6">
          <PercentageRing percentage={stats.percentage} size={100} />
          <div>
            <p className="font-display text-lg font-semibold">
              Task completion
            </p>
            <p className="text-sm text-fog-muted">
              {stats.completed} of {stats.total} tasks completed
            </p>
          </div>
        </div>
        <div className="glass rounded-2xl p-6">
          <h3 className="font-display text-base font-semibold mb-3">
            Projects assigned
          </h3>
          {projects.length === 0 ? (
            <p className="text-sm text-fog-muted">No projects assigned yet</p>
          ) : (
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
          )}
        </div>
      </div>

      {/* Task list with status and remarks */}
      <section className="mb-6">
        <h2 className="font-display text-lg font-semibold mb-4">
          Tasks & weekly status
        </h2>
        {tasks.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="text-fog-muted">No tasks assigned to this intern</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div key={task._id} className="glass rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge
                        status={task.isOverdue ? "OVERDUE" : task.myStatus}
                      />
                      {task.project && (
                        <span className="rounded-full bg-peri/10 px-2 py-0.5 font-mono text-[10px] text-peri">
                          {task.project.name}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-base font-semibold">
                      {task.title}
                    </h3>
                    <p className="mt-1 text-sm text-fog-muted line-clamp-2">
                      {task.description}
                    </p>
                    {task.deadline && (
                      <p className="mt-2 font-mono text-[11px] text-fog-muted">
                        Deadline:{" "}
                        {new Date(task.deadline).toLocaleDateString("en-IN")}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => setRemarkModal(task)}
                    className="btn-ghost text-xs shrink-0"
                  >
                    + Remark
                  </button>
                </div>

                {/* Existing remarks */}
                {task.remarks?.length > 0 && (
                  <div className="mt-3 border-t border-ink-600 pt-3 space-y-2">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                      Mentor remarks
                    </p>
                    {task.remarks.map((r, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-ink-900/60 px-3 py-2 text-xs"
                      >
                        <span className="text-amber-signal">
                          {r.by?.name || "Admin"}:
                        </span>{" "}
                        <span className="text-fog">{r.text}</span>
                        <span className="ml-2 text-fog-muted/60">
                          {new Date(r.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {task.overallRemark && (
                  <div className="mt-2 rounded-lg border border-amber-signal/20 bg-amber-signal/5 px-3 py-2 text-xs">
                    <span className="text-amber-signal font-semibold">
                      Overall remark:
                    </span>{" "}
                    {task.overallRemark}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Remark Modal */}
      {remarkModal && (
        <Modal
          title={`Add remark — ${remarkModal.title}`}
          onClose={() => {
            setRemarkModal(null);
            setRemarkText("");
          }}
        >
          <div className="space-y-4">
            <div>
              <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                Task remark
              </span>
              <textarea
                className="field min-h-[80px] resize-y"
                placeholder="Add feedback for this task..."
                value={remarkText}
                onChange={(e) => setRemarkText(e.target.value)}
              />
              <button
                className="btn-primary mt-2 text-xs"
                disabled={saving || !remarkText.trim()}
                onClick={() => addRemark(remarkModal._id)}
              >
                {saving ? "Saving..." : "Add remark"}
              </button>
            </div>
            <div className="border-t border-ink-600 pt-4">
              <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-fog-muted">
                Overall remark
              </span>
              <textarea
                className="field min-h-[60px] resize-y"
                placeholder="Overall feedback..."
                value={overallRemark || remarkModal.overallRemark || ""}
                onChange={(e) => setOverallRemark(e.target.value)}
              />
              <button
                className="btn-amber mt-2 text-xs"
                disabled={saving}
                onClick={() => saveOverallRemark(remarkModal._id)}
              >
                {saving ? "Saving..." : "Save overall remark"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
