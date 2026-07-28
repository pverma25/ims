import { NextResponse } from "next/server";
import { connectDB } from "@/ims/lib/mongodb";
import Broadcast from "@/ims/lib/models/Broadcast";
import { getSession } from "@/ims/lib/auth";
import { sanitizeInput } from "@/ims/lib/security";

// GET /api/broadcast
export async function GET() {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    await connectDB();
    let query = {};
    if (session.role === "INTERN") {
      query.$or = [
        { recipientType: "ALL" },
        { recipients: session.sub },
      ];
    }

    const broadcasts = await Broadcast.find(query)
      .populate("sentBy", "name")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      broadcasts: broadcasts.map((b) => ({
        ...b,
        _id: b._id.toString(),
        sentBy: b.sentBy
          ? { ...b.sentBy, _id: b.sentBy._id.toString() }
          : null,
        recipients: b.recipients?.map((r) => r.toString()),
      })),
    });
  } catch (e) {
    console.error("Broadcast GET error:", e);
    return NextResponse.json({ error: "Failed to load broadcasts." }, { status: 500 });
  }
}

// POST /api/broadcast — admin sends broadcast
export async function POST(req) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json(
      { error: "Only admins can send broadcasts." },
      { status: 403 }
    );

  try {
    await connectDB();
    const { message, recipientType, recipients } = await req.json();

    if (!message)
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );

    const broadcast = await Broadcast.create({
      message: sanitizeInput(message),
      sentBy: session.sub,
      recipientType: recipientType === "SELECTED" ? "SELECTED" : "ALL",
      recipients: recipientType === "SELECTED" ? recipients || [] : [],
    });

    return NextResponse.json(
      {
        broadcast: {
          ...broadcast.toObject(),
          _id: broadcast._id.toString(),
        },
      },
      { status: 201 }
    );
  } catch (e) {
    console.error("Broadcast POST error:", e);
    return NextResponse.json({ error: "Failed to send broadcast." }, { status: 500 });
  }
}
