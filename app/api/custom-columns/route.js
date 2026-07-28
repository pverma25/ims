import { NextResponse } from "next/server";
import { connectDB } from "@/ims/lib/mongodb";
import CustomColumn from "@/ims/lib/models/CustomColumn";
import { getSession } from "@/ims/lib/auth";
import { sanitizeInput } from "@/ims/lib/security";

// GET /api/custom-columns
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json({ error: "Admins only." }, { status: 403 });

  try {
    await connectDB();
    const columns = await CustomColumn.find().sort({ createdAt: 1 }).lean();
    return NextResponse.json({
      columns: columns.map((c) => ({
        ...c,
        _id: c._id.toString(),
      })),
    });
  } catch (e) {
    console.error("CustomColumns GET error:", e);
    return NextResponse.json({ error: "Failed to load columns." }, { status: 500 });
  }
}

// POST /api/custom-columns — admin adds a custom column
export async function POST(req) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json({ error: "Admins only." }, { status: 403 });

  try {
    await connectDB();
    const { name } = await req.json();

    if (!name)
      return NextResponse.json(
        { error: "Column name is required." },
        { status: 400 }
      );

    const key = sanitizeInput(name)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");

    // Check if already exists
    const exists = await CustomColumn.findOne({ key });
    if (exists)
      return NextResponse.json(
        { error: "A column with this name already exists." },
        { status: 409 }
      );

    const column = await CustomColumn.create({
      name: sanitizeInput(name),
      key,
      createdBy: session.sub,
    });

    return NextResponse.json(
      {
        column: { ...column.toObject(), _id: column._id.toString() },
      },
      { status: 201 }
    );
  } catch (e) {
    console.error("CustomColumns POST error:", e);
    return NextResponse.json({ error: "Failed to add column." }, { status: 500 });
  }
}

// DELETE /api/custom-columns
export async function DELETE(req) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json({ error: "Admins only." }, { status: 403 });

  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id)
      return NextResponse.json(
        { error: "Column ID is required." },
        { status: 400 }
      );

    await CustomColumn.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("CustomColumns DELETE error:", e);
    return NextResponse.json({ error: "Failed to delete column." }, { status: 500 });
  }
}
