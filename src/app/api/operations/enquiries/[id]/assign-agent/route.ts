import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";

const schema = z.object({
  agentId: z.string().uuid(),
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
    return NextResponse.json({ error: "Valid agentId is required." }, { status: 400 });
  }

  const { agentId, notes } = parsed.data;

  const { data: agentRow } = await auth.supabase
    .from("agent_profiles")
    .select("id, user_id")
    .eq("id", agentId)
    .maybeSingle();

  if (!agentRow) {
    return NextResponse.json({ error: "Field agent not found." }, { status: 404 });
  }

  await auth.supabase
    .from("agent_assignments")
    .update({ is_active: false })
    .eq("enquiry_id", id)
    .eq("is_active", true);

  const { data: assignment, error: assignErr } = await auth.supabase
    .from("agent_assignments")
    .insert({
      enquiry_id: id,
      agent_id: agentId,
      assigned_by: auth.user.id,
      is_active: true,
      notes: notes || null,
    })
    .select("id")
    .single();

  if (assignErr) {
    return NextResponse.json({ error: assignErr.message }, { status: 400 });
  }

  const { data: enq } = await auth.supabase
    .from("enquiries")
    .update({ status: "Agent Assigned", updated_by: auth.user.id })
    .eq("id", id)
    .select("enquiry_code, inquirer_user_id")
    .single();

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "agent_assigned",
    resource_type: "enquiry",
    resource_id: id,
    details: { agent_id: agentId, assignment_id: assignment.id },
  });

  const notifications = [
    {
      user_id: agentRow.user_id,
      channel: "in_app",
      event_type: "agent_assigned",
      title: `Lead Assigned: ${enq?.enquiry_code || id}`,
      body: "You have been assigned a verified rental enquiry. Contact the parties and schedule the site visit.",
    },
  ];
  if (enq?.inquirer_user_id) {
    notifications.push({
      user_id: enq.inquirer_user_id,
      channel: "in_app",
      event_type: "agent_assigned",
      title: `Field Agent Assigned (${enq.enquiry_code})`,
      body: "A dedicated field agent has been assigned to coordinate your site visit.",
    });
  }
  await auth.supabase.from("notifications").insert(notifications);

  return NextResponse.json({ ok: true, assignmentId: assignment.id });
}
