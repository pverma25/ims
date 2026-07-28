import { NextResponse } from "next/server";
import { connectDB } from "@/ims/lib/mongodb";
import Task from "@/ims/lib/models/Task";
import { getSession } from "@/ims/lib/auth";
import { sanitizeInput } from "@/ims/lib/security";

// POST /api/remarks — admin adds remark to a task for a specific intern
export async function POST(req) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json({ error: "Admins only." }, { status: 403 });

  try {
    await connectDB();
    const { taskId, text, overallRemark } = await req.json();

    if (!taskId)
      return NextResponse.json(
        { error: "Task ID is required." },
        { status: 400 }
      );

    const task = await Task.findById(taskId);
    if (!task)
      return NextResponse.json(
        { error: "Task not found." },
        { status: 404 }
      );

    if (text) {
      task.remarks.push({
        by: session.sub,
        text: sanitizeInput(text),
        createdAt: new Date(),
      });
    }

    if (overallRemark !== undefined) {
      task.overallRemark = sanitizeInput(overallRemark);
    }

    await task.save();

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Remarks POST error:", e);
    return NextResponse.json(
      { error: "Failed to add remark." },
      { status: 500 }
    );
  }
}
