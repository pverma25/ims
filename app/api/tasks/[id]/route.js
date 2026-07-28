import { NextResponse } from "next/server";
import { connectDB } from "@/ims/lib/mongodb";
import Task from "@/ims/lib/models/Task";
import Submission from "@/ims/lib/models/Submission";
import Project from "@/ims/lib/models/Project";
import User from "@/ims/lib/models/User";
import { getSession } from "@/ims/lib/auth";

// GET /api/tasks/:id
export async function GET(req, { params }) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    await connectDB();
    const task = await Task.findById(params.id)
      .populate("assignedTo", "name email department profilePhoto mobileNo")
      .populate("project", "name description")
      .populate("createdBy", "name")
      .populate("remarks.by", "name")
      .lean();

    if (!task)
      return NextResponse.json({ error: "Task not found." }, { status: 404 });

    const submissions = await Submission.find({ task: params.id })
      .sort({ createdAt: -1 })
      .populate("intern", "name")
      .lean();

    return NextResponse.json({
      task: {
        ...task,
        _id: task._id.toString(),
        assignedTo: task.assignedTo?.map((u) => ({
          ...u,
          _id: u._id.toString(),
        })),
        internStatuses: task.internStatuses?.map((s) => ({
          ...s,
          intern: s.intern.toString(),
        })),
        submissions: submissions.map((s) => ({
          ...s,
          _id: s._id.toString(),
          task: s.task.toString(),
          intern: s.intern
            ? { ...s.intern, _id: s.intern._id.toString() }
            : null,
        })),
      },
    });
  } catch (e) {
    console.error("Task GET error:", e);
    return NextResponse.json({ error: "Failed to load task." }, { status: 500 });
  }
}

// PATCH /api/tasks/:id — status changes, remarks, review feedback
export async function PATCH(req, { params }) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    await connectDB();
    const task = await Task.findById(params.id);
    if (!task)
      return NextResponse.json({ error: "Task not found." }, { status: 404 });

    const { status, feedback, remark, overallRemark } = await req.json();

    if (session.role === "INTERN") {
      // Intern can update their own status
      const internStatus = task.internStatuses.find(
        (s) => s.intern.toString() === session.sub
      );
      if (!internStatus)
        return NextResponse.json(
          { error: "This task isn't assigned to you." },
          { status: 403 }
        );

      if (status) {
        if (!["IN_PROGRESS", "SUBMITTED", "COMPLETED"].includes(status))
          return NextResponse.json(
            { error: "Invalid status transition." },
            { status: 400 }
          );
        internStatus.status = status;
        if (status === "COMPLETED") internStatus.completedAt = new Date();
      }
    } else {
      // Admin can update any intern's status or add feedback
      if (status) {
        const { internId } = await req.json().catch(() => ({}));
        if (internId) {
          const internStatus = task.internStatuses.find(
            (s) => s.intern.toString() === internId
          );
          if (internStatus) {
            internStatus.status = status;
            if (status === "COMPLETED") internStatus.completedAt = new Date();
          }
        }
      }

      if (feedback) {
        const latestSub = await Submission.findOne({ task: task._id })
          .sort({ createdAt: -1 });
        if (latestSub) {
          latestSub.feedback = feedback;
          await latestSub.save();
        }
      }

      if (remark) {
        task.remarks.push({
          by: session.sub,
          text: remark,
          createdAt: new Date(),
        });
      }

      if (overallRemark !== undefined) {
        task.overallRemark = overallRemark;
      }
    }

    await task.save();

    const updated = await Task.findById(task._id)
      .populate("assignedTo", "name email department profilePhoto")
      .populate("project", "name")
      .populate("remarks.by", "name")
      .lean();

    return NextResponse.json({
      task: {
        ...updated,
        _id: updated._id.toString(),
        assignedTo: updated.assignedTo?.map((u) => ({
          ...u,
          _id: u._id.toString(),
        })),
        internStatuses: updated.internStatuses?.map((s) => ({
          ...s,
          intern: s.intern.toString(),
        })),
      },
    });
  } catch (e) {
    console.error("Task PATCH error:", e);
    return NextResponse.json(
      { error: "Failed to update task." },
      { status: 500 }
    );
  }
}

// DELETE /api/tasks/:id — admin only
export async function DELETE(req, { params }) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json(
      { error: "Only admins can delete tasks." },
      { status: 403 }
    );

  try {
    await connectDB();
    await Task.findByIdAndDelete(params.id);
    await Submission.deleteMany({ task: params.id });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Task DELETE error:", e);
    return NextResponse.json(
      { error: "Failed to delete task." },
      { status: 500 }
    );
  }
}
