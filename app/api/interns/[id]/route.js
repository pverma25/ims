import { NextResponse } from "next/server";
import { connectDB } from "@/ims/lib/mongodb";
import User from "@/ims/lib/models/User";
import Task from "@/ims/lib/models/Task";
import Project from "@/ims/lib/models/Project";
import Submission from "@/ims/lib/models/Submission";
import { getSession } from "@/ims/lib/auth";
import { sanitizeInput } from "@/ims/lib/security";

// GET /api/interns/:id — full intern detail
export async function GET(req, { params }) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  // Interns can only view their own profile
  if (session.role === "INTERN" && session.sub !== params.id)
    return NextResponse.json({ error: "Access denied." }, { status: 403 });

  try {
    await connectDB();
    const intern = await User.findById(params.id).select("-password").lean();
    if (!intern || intern.role !== "INTERN")
      return NextResponse.json(
        { error: "Intern not found." },
        { status: 404 }
      );

    // Get all tasks assigned to this intern
    const tasks = await Task.find({ assignedTo: params.id })
      .populate("project", "name")
      .populate("createdBy", "name")
      .populate("remarks.by", "name")
      .sort({ createdAt: -1 })
      .lean();

    // Get submissions by this intern
    const submissions = await Submission.find({ intern: params.id })
      .populate("task", "title")
      .sort({ createdAt: -1 })
      .lean();

    // Get unique projects
    const projectIds = [
      ...new Set(
        tasks.filter((t) => t.project).map((t) => t.project._id.toString())
      ),
    ];
    const projects = await Project.find({ _id: { $in: projectIds } }).lean();

    // Calculate stats
    let totalTasks = 0;
    let completedTasks = 0;
    const now = new Date();
    const taskDetails = tasks.map((t) => {
      const myStatus = t.internStatuses?.find(
        (s) => s.intern.toString() === params.id
      );
      totalTasks++;
      if (myStatus?.status === "COMPLETED") completedTasks++;
      const isOverdue =
        t.deadline &&
        new Date(t.deadline) < now &&
        myStatus &&
        !["COMPLETED", "SUBMITTED"].includes(myStatus.status);

      return {
        ...t,
        _id: t._id.toString(),
        myStatus: myStatus?.status || "TODO",
        myCompletedAt: myStatus?.completedAt || null,
        isOverdue,
        project: t.project
          ? { ...t.project, _id: t.project._id.toString() }
          : null,
        remarks: t.remarks?.map((r) => ({
          ...r,
          by: r.by ? { _id: r.by._id.toString(), name: r.by.name } : null,
        })),
      };
    });

    // Weekly status — group tasks by week
    const weeklyStatus = {};
    taskDetails.forEach((t) => {
      const week = getWeekKey(t.createdAt);
      if (!weeklyStatus[week]) weeklyStatus[week] = [];
      weeklyStatus[week].push({
        title: t.title,
        status: t.myStatus,
        isOverdue: t.isOverdue,
      });
    });

    return NextResponse.json({
      intern: {
        ...intern,
        _id: intern._id.toString(),
        customFields: intern.customFields || {},
      },
      tasks: taskDetails,
      projects: projects.map((p) => ({
        ...p,
        _id: p._id.toString(),
      })),
      submissions: submissions.map((s) => ({
        ...s,
        _id: s._id.toString(),
        task: s.task ? { ...s.task, _id: s.task._id.toString() } : null,
      })),
      stats: {
        total: totalTasks,
        completed: completedTasks,
        percentage: totalTasks
          ? Math.round((completedTasks / totalTasks) * 100)
          : 0,
      },
      weeklyStatus,
    });
  } catch (e) {
    console.error("Intern detail error:", e);
    return NextResponse.json(
      { error: "Failed to load intern details." },
      { status: 500 }
    );
  }
}

// PATCH /api/interns/:id — admin updates intern custom fields
export async function PATCH(req, { params }) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json({ error: "Admins only." }, { status: 403 });

  try {
    await connectDB();
    const { customFields, ...otherFields } = await req.json();

    const update = {};
    if (customFields) {
      for (const [key, value] of Object.entries(customFields)) {
        update[`customFields.${key}`] = sanitizeInput(value);
      }
    }
    // Allow admin to update certain fields
    const allowed = ["college", "reference", "branch", "areaOfInterest", "startingDate", "endingDate"];
    for (const field of allowed) {
      if (otherFields[field] !== undefined) {
        update[field] = field.includes("Date")
          ? new Date(otherFields[field])
          : sanitizeInput(otherFields[field]);
      }
    }

    const user = await User.findByIdAndUpdate(params.id, update, {
      new: true,
    })
      .select("-password")
      .lean();

    return NextResponse.json({
      intern: { ...user, _id: user._id.toString() },
    });
  } catch (e) {
    console.error("Intern PATCH error:", e);
    return NextResponse.json(
      { error: "Failed to update intern." },
      { status: 500 }
    );
  }
}

function getWeekKey(date) {
  const d = new Date(date);
  const start = new Date(d);
  start.setDate(d.getDate() - d.getDay());
  return start.toISOString().split("T")[0];
}
