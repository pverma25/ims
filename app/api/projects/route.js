import { NextResponse } from "next/server";
import { connectDB } from "@/ims/lib/mongodb";
import Project from "@/ims/lib/models/Project";
import Task from "@/ims/lib/models/Task";
import { getSession } from "@/ims/lib/auth";
import { sanitizeInput } from "@/ims/lib/security";

// GET /api/projects
export async function GET() {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    await connectDB();
    const projects = await Project.find()
      .populate("createdBy", "name")
      .sort({ createdAt: -1 })
      .lean();

    // Get task counts per project
    const projectsWithStats = await Promise.all(
      projects.map(async (p) => {
        const tasks = await Task.find({ project: p._id }).lean();
        return {
          ...p,
          _id: p._id.toString(),
          createdBy: p.createdBy
            ? { ...p.createdBy, _id: p.createdBy._id.toString() }
            : null,
          taskCount: tasks.length,
        };
      })
    );

    return NextResponse.json({ projects: projectsWithStats });
  } catch (e) {
    console.error("Projects GET error:", e);
    return NextResponse.json({ error: "Failed to load projects." }, { status: 500 });
  }
}

// POST /api/projects — admin creates project
export async function POST(req) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json({ error: "Admins only." }, { status: 403 });

  try {
    await connectDB();
    const { name, description } = await req.json();
    if (!name)
      return NextResponse.json(
        { error: "Project name is required." },
        { status: 400 }
      );

    const project = await Project.create({
      name: sanitizeInput(name),
      description: sanitizeInput(description || ""),
      createdBy: session.sub,
    });

    return NextResponse.json(
      {
        project: {
          ...project.toObject(),
          _id: project._id.toString(),
        },
      },
      { status: 201 }
    );
  } catch (e) {
    console.error("Projects POST error:", e);
    return NextResponse.json({ error: "Failed to create project." }, { status: 500 });
  }
}
