import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { verifyStorageUrlParams } from "@/lib/local-db/crypto";
import { getPrivateFileAbsolutePath } from "@/lib/local-db/storage";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const bucket = searchParams.get("bucket") || "";
  const relPath = searchParams.get("path") || "";
  const exp = searchParams.get("exp") || "";
  const sig = searchParams.get("sig") || "";

  if (!bucket || !relPath || !exp || !sig) {
    return NextResponse.json({ error: "Missing parameters." }, { status: 400 });
  }

  if (!verifyStorageUrlParams(bucket, relPath, exp, sig)) {
    return NextResponse.json({ error: "Invalid or expired signed URL." }, { status: 403 });
  }

  const absPath = getPrivateFileAbsolutePath(bucket, relPath);
  if (!absPath || !fs.existsSync(absPath)) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  const buf = fs.readFileSync(absPath);
  const ext = path.extname(absPath).toLowerCase();
  const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

  return new NextResponse(buf, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "private, max-age=60",
    },
  });
}
