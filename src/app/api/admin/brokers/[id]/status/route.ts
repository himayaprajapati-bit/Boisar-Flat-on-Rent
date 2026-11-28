import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin-api";

const schema = z.object({
  approvalStatus: z.enum(["pending", "approved", "rejected", "suspended"]),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid broker status." }, { status: 400 });
  }

  const { data: updated, error } = await auth.supabase
    .from("broker_profiles")
    .update({
      approval_status: parsed.data.approvalStatus,
      approved_by: parsed.data.approvalStatus === "approved" ? auth.user.id : null,
      approved_at:
        parsed.data.approvalStatus === "approved" ? new Date().toISOString() : null,
      updated_by: auth.user.id,
    })
    .eq("id", id)
    .select("id, user_id, business_name, approval_status")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: `broker_${parsed.data.approvalStatus}`,
    resource_type: "broker_profile",
    resource_id: id,
    details: { approval_status: parsed.data.approvalStatus },
  });

  return NextResponse.json({ ok: true, broker: updated });
}
