import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["open", "in_progress", "resolved", "closed"]),
  resolutionNotes: z.string().max(1000).optional(),
});

export async function PATCH(request: Request) {
  const auth = await requireStaffRolesApi(["operations_admin", "admin", "super_admin"]);
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid complaint update." }, { status: 400 });
  }

  const { id, status, resolutionNotes } = parsed.data;

  const { data: updated, error } = await auth.supabase
    .from("complaints")
    .update({
      status,
      resolution_notes: resolutionNotes || null,
      assigned_to: auth.user.id,
    })
    .eq("id", id)
    .select("id, ticket_code, submitted_by, status")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "complaint_updated",
    resource_type: "complaint",
    resource_id: id,
    details: { ticket_code: updated.ticket_code, status },
  });

  await auth.supabase.from("notifications").insert({
    user_id: updated.submitted_by,
    channel: "in_app",
    event_type: "complaint_updated",
    title: `Support Ticket ${updated.ticket_code}: ${status}`,
    body: resolutionNotes || `Your ticket status is now ${status}.`,
  });

  return NextResponse.json({ ok: true, complaint: updated });
}
