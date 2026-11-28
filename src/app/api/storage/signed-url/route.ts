import { NextResponse } from "next/server";
import { createClient } from "@/lib/local-db/server";

const PRIVATE_BUCKETS = new Set([
  "profile-images",
  "identity-documents",
  "ownership-documents",
  "owner-private",
  "tenant-private",
  "broker-private",
  "agreements",
]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const bucket = searchParams.get("bucket") || "";
  const path = searchParams.get("path") || "";

  if (!PRIVATE_BUCKETS.has(bucket) || !path) {
    return NextResponse.json({ error: "Invalid bucket or path." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Enforce strict path ownership unless caller is Admin / Super Admin
  const isOwnerPath = path.startsWith(`${user.id}/`);
  if (!isOwnerPath) {
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);

    const isAdmin = roles?.some(
      (r) => r.role === "admin" || r.role === "super_admin"
    );
    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, 300);

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: error?.message || "Could not generate signed URL." },
      { status: 404 }
    );
  }

  return NextResponse.json({ signedUrl: data.signedUrl, expiresIn: 300 });
}
