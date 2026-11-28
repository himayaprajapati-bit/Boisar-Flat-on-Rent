import { NextResponse } from "next/server";
import { createClient } from "@/lib/local-db/server";

const ALLOWED_BUCKETS = new Set([
  "profile-images",
  "identity-documents",
  "ownership-documents",
  "owner-private",
  "tenant-private",
  "broker-private",
]);

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const bucket = String(formData.get("bucket") || "");
    const folder = String(formData.get("folder") || "general").replace(
      /[^a-zA-Z0-9_-]/g,
      ""
    );

    if (!ALLOWED_BUCKETS.has(bucket)) {
      return NextResponse.json(
        { error: "Invalid private storage bucket." },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File is required." }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WEBP, or PDF files are allowed." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 10 MB size limit." },
        { status: 400 }
      );
    }

    if (bucket === "profile-images" && file.type === "application/pdf") {
      return NextResponse.json(
        { error: "Profile photos must be JPG, PNG, or WEBP images." },
        { status: 400 }
      );
    }

    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    const safePath = `${user.id}/${folder}-${Date.now()}.${ext}`;

    const arrayBuffer = await file.arrayBuffer();
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(safePath, arrayBuffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `Upload failed: ${uploadError.message}` },
        { status: 400 }
      );
    }

    const { data: signedData } = await supabase.storage
      .from(bucket)
      .createSignedUrl(safePath, 600);

    return NextResponse.json({
      bucket,
      path: safePath,
      signedUrl: signedData?.signedUrl ?? null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload error" },
      { status: 500 }
    );
  }
}
