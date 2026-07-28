import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/lib/models/User";
import Task from "@/lib/models/Task";
import Project from "@/lib/models/Project";
import { getSession } from "@/lib/auth";

// GET /api/interns/:id/pdf — generates intern profile data for PDF
export async function GET(req, { params }) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const canAccess =
    session.role === "ADMIN" ||
    (session.role === "INTERN" && session.sub === params.id);

  if (!canAccess)
    return NextResponse.json(
      { error: "You are not authorized to view this report." },
      { status: 403 }
    );

  try {
    await connectDB();
    const intern = await User.findById(params.id).select("-password").lean();
    if (!intern || intern.role !== "INTERN")
      return NextResponse.json({ error: "Intern not found." }, { status: 404 });

    const tasks = await Task.find({ assignedTo: params.id })
      .populate("project", "name")
      .populate("remarks.by", "name")
      .sort({ createdAt: -1 })
      .lean();

    let totalTasks = 0;
    let completedTasks = 0;
    const taskDetails = tasks.map((t) => {
      const myStatus = t.internStatuses?.find(
        (s) => s.intern.toString() === params.id
      );
      totalTasks++;
      if (myStatus?.status === "COMPLETED") completedTasks++;
      return {
        title: t.title,
        project: t.project?.name || "—",
        status: myStatus?.status || "TODO",
        deadline: t.deadline ? new Date(t.deadline).toLocaleDateString("en-IN") : "No deadline",
        remarks: t.remarks?.map((r) => `${r.by?.name || "Admin"}: ${r.text}`).join("; ") || "—",
        overallRemark: t.overallRemark || "—",
      };
    });

    const percentage = totalTasks
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

    // Build HTML for PDF
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #1a1a2e; background: #fff; }
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #5D6FE0; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { font-size: 28px; color: #5D6FE0; }
        .header .subtitle { font-size: 14px; color: #666; margin-top: 4px; }
        .header .badge { background: #5D6FE0; color: white; padding: 6px 16px; border-radius: 20px; font-size: 12px; font-weight: 600; }
        .section { margin-bottom: 28px; }
        .section h2 { font-size: 16px; color: #5D6FE0; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 12px; border-bottom: 1px solid #e0e0e0; padding-bottom: 6px; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .info-item { padding: 8px 0; }
        .info-item .label { font-size: 11px; text-transform: uppercase; color: #888; letter-spacing: 1px; }
        .info-item .value { font-size: 14px; font-weight: 500; margin-top: 2px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th { background: #5D6FE0; color: white; padding: 10px 8px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; }
        td { padding: 10px 8px; border-bottom: 1px solid #eee; }
        tr:nth-child(even) { background: #f8f9ff; }
        .stats { display: flex; gap: 20px; margin-top: 10px; }
        .stat-box { background: #f0f2ff; padding: 16px 24px; border-radius: 12px; text-align: center; flex: 1; }
        .stat-box .number { font-size: 28px; font-weight: 700; color: #5D6FE0; }
        .stat-box .label { font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }
        .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e0e0e0; font-size: 11px; color: #999; text-align: center; }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <h1>${intern.name}</h1>
          <div class="subtitle">${intern.email} · ${intern.mobileNo || "N/A"}</div>
        </div>
        <div class="badge">INTERN</div>
      </div>

      <div class="section">
        <h2>Personal Information</h2>
        <div class="info-grid">
          <div class="info-item"><div class="label">College</div><div class="value">${intern.college || "—"}</div></div>
          <div class="info-item"><div class="label">Branch</div><div class="value">${intern.branch || "—"}</div></div>
          <div class="info-item"><div class="label">Reference</div><div class="value">${intern.reference || "—"}</div></div>
          <div class="info-item"><div class="label">Area of Interest</div><div class="value">${intern.areaOfInterest || "—"}</div></div>
          <div class="info-item"><div class="label">Starting Date</div><div class="value">${intern.startingDate ? new Date(intern.startingDate).toLocaleDateString("en-IN") : "—"}</div></div>
          <div class="info-item"><div class="label">Ending Date</div><div class="value">${intern.endingDate ? new Date(intern.endingDate).toLocaleDateString("en-IN") : "—"}</div></div>
          <div class="info-item"><div class="label">Department</div><div class="value">${intern.department || "—"}</div></div>
        </div>
      </div>

      <div class="section">
        <h2>Performance Overview</h2>
        <div class="stats">
          <div class="stat-box"><div class="number">${totalTasks}</div><div class="label">Total Tasks</div></div>
          <div class="stat-box"><div class="number">${completedTasks}</div><div class="label">Completed</div></div>
          <div class="stat-box"><div class="number">${percentage}%</div><div class="label">Completion Rate</div></div>
        </div>
      </div>

      <div class="section">
        <h2>Task Details</h2>
        ${taskDetails.length > 0 ? `
        <table>
          <thead>
            <tr><th>Task</th><th>Project</th><th>Status</th><th>Deadline</th><th>Remarks</th></tr>
          </thead>
          <tbody>
            ${taskDetails.map((t) => `
            <tr>
              <td>${t.title}</td>
              <td>${t.project}</td>
              <td>${t.status}</td>
              <td>${t.deadline}</td>
              <td>${t.remarks}</td>
            </tr>`).join("")}
          </tbody>
        </table>` : "<p>No tasks assigned yet.</p>"}
      </div>

      <div class="footer">
        Generated on ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} · Orbit Intern Management System
      </div>
    </body>
    </html>`;

    // Return HTML that can be rendered as PDF on the client side
    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  } catch (e) {
    console.error("PDF generation error:", e);
    return NextResponse.json({ error: "Failed to generate report." }, { status: 500 });
  }
}
