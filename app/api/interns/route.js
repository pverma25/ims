import { NextResponse } from "next/server";
import { connectDB } from "@/ims/lib/mongodb";
import User from "@/ims/lib/models/User";
import Task from "@/ims/lib/models/Task";
import CustomColumn from "@/ims/lib/models/CustomColumn";
import { getSession } from "@/ims/lib/auth";

// GET /api/interns — admin: list all interns with task stats
export async function GET(req) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json({ error: "Admins only." }, { status: 403 });

  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const branch = searchParams.get("branch") || "";
    const college = searchParams.get("college") || "";

    let query = { role: "INTERN" };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { college: { $regex: search, $options: "i" } },
      ];
    }
    if (branch) query.branch = { $regex: branch, $options: "i" };
    if (college) query.college = { $regex: college, $options: "i" };

    const interns = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    // Get custom columns
    const customColumns = await CustomColumn.find().lean();

    // Get task stats for each intern
    const internsWithStats = await Promise.all(
      interns.map(async (intern) => {
        const tasks = await Task.find({
          assignedTo: intern._id,
        })
          .select("title internStatuses deadline")
          .lean();

        let totalTasks = 0;
        let completedTasks = 0;
        let overdueTasks = 0;
        const now = new Date();

        tasks.forEach((t) => {
          const myStatus = t.internStatuses?.find(
            (s) => s.intern.toString() === intern._id.toString()
          );
          if (myStatus) {
            totalTasks++;
            if (myStatus.status === "COMPLETED") completedTasks++;
            if (
              t.deadline &&
              new Date(t.deadline) < now &&
              !["COMPLETED", "SUBMITTED"].includes(myStatus.status)
            )
              overdueTasks++;
          }
        });

        return {
          ...intern,
          _id: intern._id.toString(),
          customFields: intern.customFields || {},
          stats: {
            total: totalTasks,
            completed: completedTasks,
            overdue: overdueTasks,
            percentage: totalTasks
              ? Math.round((completedTasks / totalTasks) * 100)
              : 0,
          },
        };
      })
    );

    return NextResponse.json({
      interns: internsWithStats,
      customColumns: customColumns.map((c) => ({
        ...c,
        _id: c._id.toString(),
      })),
    });
  } catch (e) {
    console.error("Interns GET error:", e);
    return NextResponse.json(
      { error: "Failed to load interns." },
      { status: 500 }
    );
  }
}
