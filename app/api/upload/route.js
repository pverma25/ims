import { NextResponse } from "next/server";
import { getSession } from "@/ims/lib/auth";
import { uploadToCloudinary } from "@/ims/lib/cloudinary";

export async function POST(req) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file)
      return NextResponse.json(
        { error: "No file provided." },
        { status: 400 }
      );

    // Max file size: 10MB
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize)
      return NextResponse.json(
        { error: "File size must be under 10MB." },
        { status: 400 }
      );

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const folder = formData.get("folder") || "orbit-ims";

    const result = await uploadToCloudinary(buffer, {
      folder,
      resourceType: "auto",
    });

    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (e) {
    console.error("Upload error:", e);
    return NextResponse.json(
      { error: "Failed to upload file." },
      { status: 500 }
    );
  }
}
