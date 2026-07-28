import { NextResponse } from "next/server";
import { connectDB } from "@/ims/lib/mongodb";
import Submission from "@/ims/lib/models/Submission";
import Task from "@/ims/lib/models/Task";
import { getSession } from "@/ims/lib/auth";
import { sanitizeInput } from "@/ims/lib/security";

// POST /api/tasks/:id/submit — intern submits work
export async function POST(req, { params }) {
  const session = await getSession();
  if (!session || session.role !== "INTERN")
    return NextResponse.json(
      { error: "Only interns can submit work." },
      { status: 403 }
    );

  try {
    await connectDB();
    const task = await Task.findById(params.id);
    if (!task)
      return NextResponse.json({ error: "Task not found." }, { status: 404 });

    const isAssigned = task.assignedTo.some(
      (id) => id.toString() === session.sub
    );
    if (!isAssigned)
      return NextResponse.json(
        { error: "This task isn't assigned to you." },
        { status: 403 }
      );

    const { content, link } = await req.json();
    if (!content)
      return NextResponse.json(
        { error: "Submission content is required." },
        { status: 400 }
      );

    const submission = await Submission.create({
      content: sanitizeInput(content),
      link: link ? sanitizeInput(link) : "",
      task: task._id,
      intern: session.sub,
    });

    // Update intern's status to SUBMITTED
    const internStatus = task.internStatuses.find(
      (s) => s.intern.toString() === session.sub
    );
    if (internStatus) {
      internStatus.status = "SUBMITTED";
      await task.save();
    }

    return NextResponse.json(
      {
        submission: {
          ...submission.toObject(),
          _id: submission._id.toString(),
        },
      },
      { status: 201 }
    );
  } catch (e) {
    console.error("Submit error:", e);
    return NextResponse.json(
      { error: "Failed to submit work." },
      { status: 500 }
    );
  }
}
