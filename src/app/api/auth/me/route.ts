import { NextResponse } from "next/server";
import { createClient } from "@/lib/local-db/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();

  if (!user) {
    return NextResponse.json({ authenticated: false, user: null });
  }

  const { data: roleRows } = await db
    .from("user_roles")
    .select("role, is_primary")
    .eq("user_id", user.id);

  const role =
    roleRows?.find((r: { is_primary?: boolean }) => r.is_primary)?.role ||
    roleRows?.[0]?.role ||
    user.user_metadata?.requested_role ||
    "tenant";

  return NextResponse.json({
    authenticated: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.user_metadata?.full_name || user.email,
      role,
    },
  });
}
