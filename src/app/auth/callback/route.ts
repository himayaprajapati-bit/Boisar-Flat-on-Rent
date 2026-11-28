import { NextResponse } from "next/server";
import { createClient } from "@/lib/local-db/server";
import { getDashboardPathForRole } from "@/lib/auth/roles";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const next = searchParams.get("next");

  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();

  if (user) {
    if (next && next.startsWith("/")) {
      return NextResponse.redirect(`${origin}${next}`);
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

    return NextResponse.redirect(`${origin}${getDashboardPathForRole(role)}`);
  }

  return NextResponse.redirect(`${origin}/login`);
}
