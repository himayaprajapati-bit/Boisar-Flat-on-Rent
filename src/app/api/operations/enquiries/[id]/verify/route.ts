import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";

const schema = z.object({
  status: z.enum(["Verification Pending", "Verified", "On Hold", "Cancelled"]),
  notes: z.string().max(400).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRolesApi(["operations_admin", "admin", "super_admin"]);
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid verification payload." }, { status: 400 });
  }

  const { status, notes } = parsed.data;

  const { data: updated, error } = await auth.supabase
    .from("enquiries")
    .update({
      status,
      verified_by: status === "Verified" ? auth.user.id : null,
      verified_at: status === "Verified" ? new Date().toISOString() : null,
      updated_by: auth.user.id,
    })
    .eq("id", id)
    .select("id, enquiry_code, status, inquirer_user_id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "enquiry_verification_updated",
    resource_type: "enquiry",
    resource_id: id,
    details: { enquiry_code: updated.enquiry_code, status, notes: notes || null },
  });

  return NextResponse.json({ ok: true, enquiry: updated });
}
