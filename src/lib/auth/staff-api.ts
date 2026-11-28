import { NextResponse } from "next/server";
import { createClient } from "@/lib/local-db/server";
import { AppRole } from "./roles";

export async function requireStaffRolesApi(allowedRoles: AppRole[]) {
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

  const roles = (roleRows?.map((r) => r.role) || []) as AppRole[];
  const matched =
    roles.find((r) => r === "super_admin") ||
    roles.find((r) => allowedRoles.includes(r));

  if (!matched) {
    return {
      error: NextResponse.json(
        { error: "Forbidden for current user role." },
        { status: 403 }
      ),
      supabase: null,
      user: null,
      role: null,
    };
  }

  return { error: null, supabase, user, role: matched };
}
