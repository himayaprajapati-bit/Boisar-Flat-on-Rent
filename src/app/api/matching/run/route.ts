import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/local-db/server";
import { runMatchingForRequirement } from "@/lib/matching/run-matching";

const schema = z.object({
  requirementId: z.string().uuid(),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid requirement ID." }, { status: 400 });
  }

  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const roles = roleRows?.map((r) => r.role) || [];
  const isStaff = roles.some((r) =>
    ["operations_admin", "admin", "super_admin"].includes(r)
  );

  if (!isStaff) {
    const { data: reqOwner } = await supabase
      .from("tenant_requirements")
      .select("id, tenant_profiles!inner(user_id)")
      .eq("id", parsed.data.requirementId)
      .eq("tenant_profiles.user_id", user.id)
      .maybeSingle();

    if (!reqOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const matches = await runMatchingForRequirement(
    supabase,
    parsed.data.requirementId
  );

  return NextResponse.json({
    ok: true,
    matchCount: matches.length,
    matches,
  });
}
