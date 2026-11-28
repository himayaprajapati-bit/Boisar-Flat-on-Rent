import { NextResponse } from "next/server";
import { createClient } from "@/lib/local-db/server";

export async function requireAdminApi() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      supabase: null,
      user: null,
      role: null,
    };
  }

  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const roles = roleRows?.map((r) => r.role) || [];
  const adminRole = roles.includes("super_admin")
    ? "super_admin"
    : roles.includes("admin")
    ? "admin"
    : null;

  if (!adminRole) {
    return {
      error: NextResponse.json({ error: "Forbidden: Admin role required." }, { status: 403 }),
      supabase: null,
      user: null,
      role: null,
    };
  }

  return { error: null, supabase, user, role: adminRole };
}
