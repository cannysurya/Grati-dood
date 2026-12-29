import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import crypto from "node:crypto";
import path from "node:path";
import { UPLOADS_DIR } from "@/db";
import { getRecipientSession, isAdminAuthenticated } from "@/lib/auth";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  const isAdmin = await isAdminAuthenticated();
  const recipient = await getRecipientSession();

  if (!isAdmin && !recipient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided" }, { status: 400 });
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File must be an image" }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be smaller than 10MB" },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const filename = `${crypto.randomBytes(12).toString("hex")}.webp`;
  const outputPath = path.join(UPLOADS_DIR, filename);

  try {
    await sharp(buffer)
      .rotate() // Respect EXIF orientation from mobile cameras
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(outputPath);

    return NextResponse.json({
      url: `/api/uploads/${filename}`,
      filename,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not process image file" },
      { status: 400 }
    );
  }
}
