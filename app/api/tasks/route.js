import { NextResponse } from "next/server";
import { connectDB } from "@/ims/lib/mongodb";
import Task from "@/ims/lib/models/Task";
import Project from "@/ims/lib/models/Project";
import User from "@/ims/lib/models/User";
import { getSession } from "@/ims/lib/auth";
import { sanitizeInput } from "@/ims/lib/security";

// GET /api/tasks — admins see all, interns see their own
export async function GET(req) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("project");
    const status = searchParams.get("status");

    let query = {};
    if (session.role === "INTERN") {
      query.assignedTo = session.sub;
    }
    if (projectId) query.project = projectId;
    if (status && status !== "ALL") query["internStatuses.status"] = status;

    const tasks = await Task.find(query)
      .sort({ deadline: 1, createdAt: -1 })
      .populate("assignedTo", "name email department profilePhoto mobileNo")
      .populate("project", "name")
      .populate("createdBy", "name")
      .populate("remarks.by", "name")
      .lean();

    // Serialize ObjectIds
    const serialized = tasks.map((t) => ({
      ...t,
      _id: t._id.toString(),
      assignedTo: t.assignedTo?.map((u) => ({
        ...u,
        _id: u._id.toString(),
      })),
      project: t.project
        ? { ...t.project, _id: t.project._id.toString() }
        : null,
      createdBy: t.createdBy
        ? { ...t.createdBy, _id: t.createdBy._id.toString() }
        : null,
      internStatuses: t.internStatuses?.map((s) => ({
        ...s,
        intern: s.intern.toString(),
      })),
      remarks: t.remarks?.map((r) => ({
        ...r,
        by: r.by
          ? { ...r.by, _id: r.by._id.toString(), name: r.by.name }
          : null,
      })),
    }));

    return NextResponse.json({ tasks: serialized });
  } catch (e) {
    console.error("Tasks GET error:", e);
    return NextResponse.json({ error: "Failed to load tasks." }, { status: 500 });
  }
}

// POST /api/tasks — admin assigns task to one or many interns
export async function POST(req) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json(
      { error: "Only admins can assign tasks." },
      { status: 403 }
    );

  try {
    await connectDB();
    const {
      title,
      description,
      deadline,
      priority,
      assignedTo,
      projectId,
    } = await req.json();

    if (!title || !description)
      return NextResponse.json(
        { error: "Title and description are required." },
        { status: 400 }
      );

    // assignedTo can be a single ID or an array
    const internIds = Array.isArray(assignedTo)
      ? assignedTo
      : assignedTo
      ? [assignedTo]
      : [];

    if (internIds.length === 0)
      return NextResponse.json(
        { error: "At least one intern must be selected." },
        { status: 400 }
      );

    let deadlineDate = null;
    if (deadline) {
      deadlineDate = new Date(deadline);
      if (isNaN(deadlineDate))
        return NextResponse.json(
          { error: "Invalid deadline date." },
          { status: 400 }
        );
    }

    const internStatuses = internIds.map((id) => ({
      intern: id,
      status: "TODO",
      completedAt: null,
    }));

    const task = await Task.create({
      title: sanitizeInput(title),
      description: sanitizeInput(description),
      deadline: deadlineDate,
      priority: ["LOW", "MEDIUM", "HIGH"].includes(priority)
        ? priority
        : "MEDIUM",
      assignedTo: internIds,
      internStatuses,
      project: projectId || null,
      createdBy: session.sub,
    });

    const populated = await Task.findById(task._id)
      .populate("assignedTo", "name email department")
      .populate("project", "name")
      .lean();

    return NextResponse.json(
      {
        task: {
          ...populated,
          _id: populated._id.toString(),
          assignedTo: populated.assignedTo?.map((u) => ({
            ...u,
            _id: u._id.toString(),
          })),
        },
      },
      { status: 201 }
    );
  } catch (e) {
    console.error("Tasks POST error:", e);
    return NextResponse.json(
      { error: "Failed to create task." },
      { status: 500 }
    );
  }
}
