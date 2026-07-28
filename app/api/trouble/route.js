import { NextResponse } from "next/server";
import { connectDB } from "@/ims/lib/mongodb";
import Trouble from "@/ims/lib/models/Trouble";
import { getSession } from "@/ims/lib/auth";
import { sanitizeInput } from "@/ims/lib/security";
import { sendEmail } from "@/ims/lib/email";

// GET /api/trouble
export async function GET() {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    await connectDB();
    let query = {};
    // Interns see only their own troubles
    if (session.role === "INTERN") {
      query.intern = session.sub;
    }

    const troubles = await Trouble.find(query)
      .populate("intern", "name email profilePhoto")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      troubles: troubles.map((t) => ({
        ...t,
        _id: t._id.toString(),
        intern: t.intern
          ? { ...t.intern, _id: t.intern._id.toString() }
          : null,
      })),
    });
  } catch (e) {
    console.error("Trouble GET error:", e);
    return NextResponse.json({ error: "Failed to load troubles." }, { status: 500 });
  }
}

// POST /api/trouble — intern reports trouble or requests leave
export async function POST(req) {
  const session = await getSession();
  if (!session || session.role !== "INTERN")
    return NextResponse.json(
      { error: "Only interns can report troubles." },
      { status: 403 }
    );

  try {
    await connectDB();
    const { type, title, description } = await req.json();

    if (!type || !title || !description)
      return NextResponse.json(
        { error: "Type, title, and description are required." },
        { status: 400 }
      );

    if (!["TROUBLE", "LEAVE"].includes(type))
      return NextResponse.json(
        { error: "Type must be TROUBLE or LEAVE." },
        { status: 400 }
      );

    const trouble = await Trouble.create({
      intern: session.sub,
      type,
      title: sanitizeInput(title),
      description: sanitizeInput(description),
    });

    return NextResponse.json(
      {
        trouble: {
          ...trouble.toObject(),
          _id: trouble._id.toString(),
        },
      },
      { status: 201 }
    );
  } catch (e) {
    console.error("Trouble POST error:", e);
    return NextResponse.json({ error: "Failed to report trouble." }, { status: 500 });
  }
}

// PATCH /api/trouble — admin marks as resolved (never deletes)
export async function PATCH(req) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json(
      { error: "Only admins can resolve troubles." },
      { status: 403 }
    );

  try {
    await connectDB();
    const { troubleId, adminResolvedTag } = await req.json();

    if (!troubleId)
      return NextResponse.json(
        { error: "Trouble ID is required." },
        { status: 400 }
      );

    const trouble = await Trouble.findByIdAndUpdate(
      troubleId,
      {
        isResolved: true,
        adminResolvedTag: sanitizeInput(adminResolvedTag || "Resolved"),
        resolvedAt: new Date(),
      },
      { new: true }
    )
      .populate("intern", "name email")
      .lean();

    if (!trouble)
      return NextResponse.json(
        { error: "Trouble not found." },
        { status: 404 }
      );

    let emailSent = false;
    if (trouble.intern?.email) {
      let subject, messageHtml;
      
      if (trouble.type === "LEAVE") {
        const status = (adminResolvedTag || "PROCESSED").toUpperCase();
        subject = `Leave Request ${status}`;
        messageHtml = `
          <div style="font-family: sans-serif; padding: 20px; color: #333;">
            <h2 style="color: ${status === "ACCEPTED" ? "#2e7d32" : "#c62828"};">Leave Request ${status}</h2>
            <p>Hi ${trouble.intern.name},</p>
            <p>Your leave request regarding <strong>${trouble.title}</strong> has been <strong>${status.toLowerCase()}</strong> by the admin.</p>
            <p style="margin-top: 30px; font-size: 12px; color: #888;">Automated message from Orbit Intern Management System</p>
          </div>
        `;
      } else {
        const tag = adminResolvedTag || "RESOLVED";
        subject = `Trouble Ticket Update: ${tag.toUpperCase()}`;
        messageHtml = `
          <div style="font-family: sans-serif; padding: 20px; color: #333;">
            <h2 style="color: #1976d2;">Trouble Ticket Resolved</h2>
            <p>Hi ${trouble.intern.name},</p>
            <p>Your trouble report regarding <strong>${trouble.title}</strong> has been marked as <strong>${tag}</strong> by the admin.</p>
            <p style="margin-top: 30px; font-size: 12px; color: #888;">Automated message from Orbit Intern Management System</p>
          </div>
        `;
      }

      emailSent = await sendEmail({
        to: trouble.intern.email,
        subject,
        html: messageHtml,
      });
    }

    return NextResponse.json({
      trouble: {
        ...trouble,
        _id: trouble._id.toString(),
        intern: trouble.intern
          ? { ...trouble.intern, _id: trouble.intern._id.toString() }
          : null,
      },
      emailSent,
    });
  } catch (e) {
    console.error("Trouble PATCH error:", e);
    return NextResponse.json({ error: "Failed to resolve trouble." }, { status: 500 });
  }
}
