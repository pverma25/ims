import { NextResponse } from "next/server";
import { connectDB } from "@/ims/lib/mongodb";
import GatePass from "@/ims/lib/models/GatePass";
import User from "@/ims/lib/models/User";
import { getSession } from "@/ims/lib/auth";
import { sanitizeInput } from "@/ims/lib/security";
import { sendEmail } from "@/ims/lib/email";

// GET /api/gate-pass
export async function GET() {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    await connectDB();
    let query = {};
    if (session.role === "INTERN") {
      query.intern = session.sub;
    }

    const passes = await GatePass.find(query)
      .populate("intern", "name email mobileNo profilePhoto")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      passes: passes.map((p) => ({
        ...p,
        _id: p._id.toString(),
        intern: p.intern
          ? { ...p.intern, _id: p.intern._id.toString() }
          : null,
      })),
    });
  } catch (e) {
    console.error("GatePass GET error:", e);
    return NextResponse.json({ error: "Failed to load gate passes." }, { status: 500 });
  }
}

// POST /api/gate-pass — intern requests a gate pass
export async function POST(req) {
  const session = await getSession();
  if (!session || session.role !== "INTERN")
    return NextResponse.json(
      { error: "Only interns can request gate passes." },
      { status: 403 }
    );

  try {
    await connectDB();
    const { requestDate, reason } = await req.json();

    if (!requestDate || !reason)
      return NextResponse.json(
        { error: "Date and reason are required." },
        { status: 400 }
      );

    const reqDate = new Date(requestDate);
    if (isNaN(reqDate))
      return NextResponse.json(
        { error: "Invalid date." },
        { status: 400 }
      );

    const now = new Date();
    const hoursUntil = (reqDate - now) / (1000 * 60 * 60);
    const isLessThan24Hours = hoursUntil < 24;

    // If less than 24 hours, still create but flag it
    const pass = await GatePass.create({
      intern: session.sub,
      requestDate: reqDate,
      reason: sanitizeInput(reason),
      isLessThan24Hours,
    });

    return NextResponse.json(
      {
        pass: { ...pass.toObject(), _id: pass._id.toString() },
        warning: isLessThan24Hours
          ? "This request is less than 24 hours prior. It can only be accepted if you call the admin directly."
          : null,
      },
      { status: 201 }
    );
  } catch (e) {
    console.error("GatePass POST error:", e);
    return NextResponse.json({ error: "Failed to create gate pass." }, { status: 500 });
  }
}

// PATCH /api/gate-pass — admin accepts/rejects
export async function PATCH(req) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json(
      { error: "Only admins can accept/reject gate passes." },
      { status: 403 }
    );

  try {
    await connectDB();
    const { passId, status, adminRemark, notificationMethod = "WHATSAPP" } = await req.json();

    if (!passId || !["ACCEPTED", "REJECTED"].includes(status))
      return NextResponse.json(
        { error: "Pass ID and valid status (ACCEPTED/REJECTED) are required." },
        { status: 400 }
      );

    const pass = await GatePass.findByIdAndUpdate(
      passId,
      {
        status,
        adminRemark: sanitizeInput(adminRemark || ""),
        respondedAt: new Date(),
      },
      { new: true }
    )
      .populate("intern", "name email mobileNo")
      .lean();

    if (!pass)
      return NextResponse.json(
        { error: "Gate pass not found." },
        { status: 404 }
      );

    const messageText = `Hi ${pass.intern?.name}, your gate pass request for ${new Date(pass.requestDate).toLocaleDateString()} has been ${status.toLowerCase()}.${adminRemark ? ` Remark: ${adminRemark}` : ""}`;
    let emailSent = false;

    // Always generate WhatsApp URL as a fallback
    const phone = pass.intern?.mobileNo?.replace(/[^0-9]/g, "");
    const whatsappUrl = phone
      ? `https://wa.me/91${phone}?text=${encodeURIComponent(messageText)}`
      : null;

    if (["EMAIL", "BOTH"].includes(notificationMethod) && pass.intern?.email) {
      const html = `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: ${status === "ACCEPTED" ? "#2e7d32" : "#c62828"};">Gate Pass ${status}</h2>
          <p>Hi ${pass.intern?.name},</p>
          <p>Your gate pass request for <strong>${new Date(pass.requestDate).toLocaleDateString()}</strong> has been <strong>${status.toLowerCase()}</strong>.</p>
          ${adminRemark ? `<p><strong>Admin Remark:</strong> ${adminRemark}</p>` : ""}
          <p style="margin-top: 30px; font-size: 12px; color: #888;">Automated message from Orbit Intern Management System</p>
        </div>
      `;
      emailSent = await sendEmail({
        to: pass.intern.email,
        subject: `Gate Pass Request ${status}`,
        html,
      });
    }

    return NextResponse.json({
      pass: {
        ...pass,
        _id: pass._id.toString(),
        intern: pass.intern
          ? { ...pass.intern, _id: pass.intern._id.toString() }
          : null,
      },
      whatsappUrl,
      emailSent,
    });
  } catch (e) {
    console.error("GatePass PATCH error:", e);
    return NextResponse.json({ error: "Failed to update gate pass." }, { status: 500 });
  }
}
