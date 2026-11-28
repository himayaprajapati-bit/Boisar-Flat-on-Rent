import { NextResponse } from "next/server";
import { createClient } from "@/lib/local-db/server";
import { processPropertyImage } from "@/lib/media/process-image";

const IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const FLOOR_PLAN_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
const VIDEO_MIME = new Set(["video/mp4"]);

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Authorize owner, approved broker, admin, or super_admin
  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const roles = roleRows?.map((r) => r.role) || [];
  let authorized =
    roles.includes("owner") ||
    roles.includes("admin") ||
    roles.includes("super_admin");

  if (!authorized && roles.includes("broker")) {
    const { data: broker } = await supabase
      .from("broker_profiles")
      .select("approval_status")
      .eq("user_id", user.id)
      .maybeSingle();
    authorized = broker?.approval_status === "approved";
  }

  if (!authorized) {
    return NextResponse.json(
      { error: "Only owners, approved brokers, or admins may upload property media." },
      { status: 403 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kind = String(formData.get("kind") || "image"); // image | floor_plan | video
    const roleTag = String(formData.get("roleTag") || "interior").replace(
      /[^a-zA-Z0-9_-]/g,
      ""
    );

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Media file is required." }, { status: 400 });
    }

    if (kind === "video") {
      if (!VIDEO_MIME.has(file.type)) {
        return NextResponse.json(
          { error: "Property video must be MP4 format." },
          { status: 400 }
        );
      }
      if (file.size > 25 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Property video exceeds 25 MB limit." },
          { status: 400 }
        );
      }
    } else if (kind === "floor_plan") {
      if (!FLOOR_PLAN_MIME.has(file.type)) {
        return NextResponse.json(
          { error: "Floor plan must be JPG, PNG, WEBP, or PDF." },
          { status: 400 }
        );
      }
      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Floor plan exceeds 10 MB limit." },
          { status: 400 }
        );
      }
    } else {
      if (!IMAGE_MIME.has(file.type)) {
        return NextResponse.json(
          { error: "Property photos must be JPG, PNG, or WEBP." },
          { status: 400 }
        );
      }
      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Each property photo must be 10 MB or smaller." },
          { status: 400 }
        );
      }
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    let uploadBuffer: Buffer = rawBuffer;
    let contentType = file.type;
    let exifStripped = false;
    let watermarked = false;
    let ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";

    if (kind === "image") {
      const processed = await processPropertyImage(rawBuffer);
      uploadBuffer = processed.buffer;
      contentType = processed.contentType;
      exifStripped = processed.exifStripped;
      watermarked = processed.watermarked;
      ext = "jpg";
    }

    const storagePath = `${user.id}/properties/${kind}-${roleTag}-${Date.now()}-${Math.floor(
      100 + Math.random() * 900
    )}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from("property-public")
      .upload(storagePath, uploadBuffer, {
        contentType,
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: `Storage upload failed: ${uploadErr.message}` },
        { status: 400 }
      );
    }

    const { data: pub } = supabase.storage
      .from("property-public")
      .getPublicUrl(storagePath);

    return NextResponse.json({
      storagePath,
      publicUrl: pub.publicUrl,
      exifStripped,
      watermarked,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Media processing error" },
      { status: 500 }
    );
  }
}
