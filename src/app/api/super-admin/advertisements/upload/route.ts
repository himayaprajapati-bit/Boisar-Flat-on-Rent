import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";

const ALLOWED_MIME_EXT: Record<string, { ext: string; format: "png" | "jpeg" | "webp" | "gif" }> = {
  "image/png": { ext: "png", format: "png" },
  "image/jpeg": { ext: "jpg", format: "jpeg" },
  "image/jpg": { ext: "jpg", format: "jpeg" },
  "image/webp": { ext: "webp", format: "webp" },
  "image/gif": { ext: "gif", format: "gif" },
  "image/avif": { ext: "png", format: "png" },
};

const MAX_AD_BYTES = 6 * 1024 * 1024;

export async function POST(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin", "regional_admin", "broker"]);
  if (auth.error || !auth.user) return auth.error!;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const meta = ALLOWED_MIME_EXT[file.type];
    if (!meta) {
      return NextResponse.json(
        { error: "Unsupported ad format. Upload PNG, JPEG, WEBP, or animated GIF (SVG & executables blocked)." },
        { status: 400 }
      );
    }

    const limitBytes = auth.role === "super_admin" ? MAX_AD_BYTES : 2 * 1024 * 1024;
    if (file.size <= 0 || file.size > limitBytes) {
      return NextResponse.json(
        { error: `Advertisement creative must be under ${Math.round(limitBytes / (1024 * 1024))} MB.` },
        { status: 400 }
      );
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const buffer = file.type === "image/avif" ? await sharp(rawBuffer).png().toBuffer() : rawBuffer;
    const uploadsDir = path.join(process.cwd(), "public", "uploads", "ads");
    fs.mkdirSync(uploadsDir, { recursive: true });

    const filename = `ad-${Date.now()}-${randomUUID().slice(0, 8)}.${meta.ext}`;
    fs.writeFileSync(path.join(uploadsDir, filename), buffer);

    return NextResponse.json({
      url: `/uploads/ads/${filename}`,
      format: meta.format,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to upload ad creative." },
      { status: 500 }
    );
  }
}
