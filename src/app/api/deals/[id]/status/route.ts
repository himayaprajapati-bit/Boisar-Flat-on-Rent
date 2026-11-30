import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";
import {
  FIELD_AGENT_ALLOWED_STATUSES,
  WORKFLOW_STATUSES,
  WorkflowStatus,
  canTransitionWorkflowStatus,
} from "@/lib/deals/workflow";

const schema = z.object({
  status: z.enum(WORKFLOW_STATUSES),
  note: z.string().max(600).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffRolesApi([
    "field_agent",
    "operations_admin",
    "admin",
    "super_admin",
  ]);
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid deal status." }, { status: 400 });
  }

  const nextStatus = parsed.data.status;

  if (
    auth.role === "field_agent" &&
    !FIELD_AGENT_ALLOWED_STATUSES.includes(nextStatus)
  ) {
    return NextResponse.json(
      {
        error:
          "Field agents can update leads only through Contacted, Visit Scheduled, Visit Completed, and Negotiation.",
      },
      { status: 403 }
    );
  }

  const { data: deal, error: fetchErr } = await auth.supabase
    .from("deals")
    .select(
      "id, deal_code, status, enquiry_id, agent_id, owner_profiles(user_id), tenant_profiles(user_id)"
    )
    .eq("id", id)
    .maybeSingle();

  if (fetchErr || !deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  if (auth.role === "field_agent") {
    const { data: agentRow } = await auth.supabase
      .from("agent_profiles")
      .select("id")
      .eq("user_id", auth.user.id)
      .maybeSingle();
    if (!agentRow || deal.agent_id !== agentRow.id) {
      return NextResponse.json(
        { error: "Field agents may update only deals assigned to them." },
        { status: 403 }
      );
    }
  }

  const currentStatus = deal.status as WorkflowStatus;
  if (!canTransitionWorkflowStatus(currentStatus, nextStatus)) {
    return NextResponse.json(
      {
        error: `Transition from "${currentStatus}" to "${nextStatus}" is not permitted.`,
      },
      { status: 400 }
    );
  }

  const updateFields: Record<string, unknown> = {
    status: nextStatus,
    updated_by: auth.user.id,
  };
  if (nextStatus === "Confirmed") updateFields.confirmed_at = new Date().toISOString();
  if (nextStatus === "Handover Pending") updateFields.handover_at = new Date().toISOString();
  if (nextStatus === "Closed") updateFields.closed_at = new Date().toISOString();

  const { error: updErr } = await auth.supabase
    .from("deals")
    .update(updateFields)
    .eq("id", id);

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 400 });
  }

  if (deal.enquiry_id) {
    await auth.supabase
      .from("enquiries")
      .update({ status: nextStatus, updated_by: auth.user.id })
      .eq("id", deal.enquiry_id);
  }

  await auth.supabase.from("deal_status_history").insert({
    deal_id: id,
    previous_status: currentStatus,
    new_status: nextStatus,
    note: parsed.data.note || null,
    changed_by: auth.user.id,
  });

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "deal_status_changed",
    resource_type: "deal",
    resource_id: id,
    details: {
      deal_code: deal.deal_code,
      previous_status: currentStatus,
      new_status: nextStatus,
      note: parsed.data.note || null,
    },
  });

  const ownerProf = Array.isArray(deal.owner_profiles)
    ? deal.owner_profiles[0]
    : deal.owner_profiles;
  const tenantProf = Array.isArray(deal.tenant_profiles)
    ? deal.tenant_profiles[0]
    : deal.tenant_profiles;

  const notifyIds = [
    (ownerProf as { user_id?: string } | null)?.user_id,
    (tenantProf as { user_id?: string } | null)?.user_id,
  ].filter(Boolean) as string[];

  if (notifyIds.length > 0) {
    await auth.supabase.from("notifications").insert(
      notifyIds.map((uid) => ({
        user_id: uid,
        channel: "in_app",
        event_type: "deal_updated",
        title: `Deal ${deal.deal_code}: ${nextStatus}`,
        body: parsed.data.note || `Deal status moved to ${nextStatus}.`,
      }))
    );
  }

  return NextResponse.json({ ok: true, status: nextStatus });
}
