import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";

const scheduleSchema = z.object({
  enquiryId: z.string().uuid(),
  scheduledAt: z.string().min(5),
  agentId: z.string().uuid().optional().nullable(),
});

const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["scheduled", "rescheduled", "completed", "cancelled"]),
  scheduledAt: z.string().optional(),
  visitFeedback: z.string().max(1000).optional(),
  ownerConfirmed: z.boolean().optional(),
  tenantConfirmed: z.boolean().optional(),
});

export async function POST(request: Request) {
  const auth = await requireStaffRolesApi([
    "field_agent",
    "operations_admin",
    "admin",
    "super_admin",
  ]);
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = scheduleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid appointment input." }, { status: 400 });
  }

  const { enquiryId, scheduledAt, agentId } = parsed.data;

  const { data: enq } = await auth.supabase
    .from("enquiries")
    .select("id, enquiry_code, property_id, inquirer_user_id")
    .eq("id", enquiryId)
    .maybeSingle();

  if (!enq) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  let resolvedAgentId = agentId || null;
  if (!resolvedAgentId && auth.role === "field_agent") {
    const { data: ag } = await auth.supabase
      .from("agent_profiles")
      .select("id")
      .eq("user_id", auth.user.id)
      .maybeSingle();
    resolvedAgentId = ag?.id || null;
  }

  const { data: appt, error } = await auth.supabase
    .from("appointments")
    .insert({
      enquiry_id: enq.id,
      property_id: enq.property_id,
      agent_id: resolvedAgentId,
      scheduled_at: scheduledAt,
      status: "scheduled",
      created_by: auth.user.id,
      updated_by: auth.user.id,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase
    .from("enquiries")
    .update({ status: "Visit Scheduled", updated_by: auth.user.id })
    .eq("id", enq.id);

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "visit_scheduled",
    resource_type: "appointment",
    resource_id: appt.id,
    details: { enquiry_id: enq.id, scheduled_at: scheduledAt },
  });

  if (enq.inquirer_user_id) {
    await auth.supabase.from("notifications").insert({
      user_id: enq.inquirer_user_id,
      channel: "in_app",
      event_type: "visit_scheduled",
      title: `Site Visit Scheduled (${enq.enquiry_code})`,
      body: `Your guided site visit is scheduled for ${new Date(scheduledAt).toLocaleString("en-IN")}.`,
    });
  }

  return NextResponse.json({ ok: true, appointment: appt });
}

export async function PATCH(request: Request) {
  const auth = await requireStaffRolesApi([
    "field_agent",
    "operations_admin",
    "admin",
    "super_admin",
  ]);
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid appointment update." }, { status: 400 });
  }

  const d = parsed.data;
  const updatePayload: Record<string, unknown> = {
    status: d.status,
    updated_by: auth.user.id,
  };
  if (d.scheduledAt) updatePayload.scheduled_at = d.scheduledAt;
  if (d.visitFeedback !== undefined) updatePayload.visit_feedback = d.visitFeedback;
  if (d.ownerConfirmed !== undefined) updatePayload.owner_confirmed = d.ownerConfirmed;
  if (d.tenantConfirmed !== undefined) updatePayload.tenant_confirmed = d.tenantConfirmed;
  if (d.status === "completed") updatePayload.completed_at = new Date().toISOString();

  const { data: appt, error } = await auth.supabase
    .from("appointments")
    .update(updatePayload)
    .eq("id", d.id)
    .select("id, enquiry_id, status")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (d.status === "completed") {
    await auth.supabase
      .from("enquiries")
      .update({ status: "Visit Completed", updated_by: auth.user.id })
      .eq("id", appt.enquiry_id);
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: `visit_${d.status}`,
    resource_type: "appointment",
    resource_id: appt.id,
    details: updatePayload,
  });

  return NextResponse.json({ ok: true, appointment: appt });
}
