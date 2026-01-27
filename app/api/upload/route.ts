import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { uploadToS3 } from "@/lib/s3-upload";

const ACCEPTED_FORMATS = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(req: Request) {
  try {
    // Check authentication
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    if (!ACCEPTED_FORMATS.includes(file.type)) {
      return NextResponse.json(
        { error: `Invalid file format. Accepted: ${ACCEPTED_FORMATS.join(", ")}` },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File too large. Maximum ${MAX_FILE_SIZE / 1024 / 1024}MB allowed` },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Determine folder based on context (you can enhance this logic)
    // For now, default to "car-listings" - this can be passed in FormData if needed
    const folder = (formData.get("folder") as string) || "car-listings";

    if (!["damage-reports", "car-listings", "user-profiles"].includes(folder)) {
      return NextResponse.json(
        { error: "Invalid folder specified" },
        { status: 400 }
      );
    }

    // Upload to S3
    const s3Url = await uploadToS3({
      folder: folder as "damage-reports" | "car-listings" | "user-profiles",
      fileName: file.name,
      fileBuffer: buffer,
      contentType: file.type,
      metadata: {
        userId: session.user?.email || "unknown",
        uploadedAt: new Date().toISOString(),
      },
    });

    return NextResponse.json({
      url: s3Url,
      name: file.name,
      size: file.size,
      type: file.type,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: `Upload failed: ${error instanceof Error ? error.message : "Unknown error"}` },
      { status: 500 }
    );
  }
}
