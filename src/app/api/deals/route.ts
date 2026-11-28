import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";
import { generateUniqueDealCode } from "@/lib/deals/workflow";

const createDealSchema = z.object({
  enquiryId: z.string().uuid(),
  agreedMonthlyRent: z.number().positive(),
  agreedSecurityDeposit: z.number().min(0),
  agreedMaintenance: z.number().min(0),
  agreementDurationMonths: z.number().int().min(1).max(120).default(11),
  moveInDate: z.string().nullable().optional(),
  specialClauses: z.string().max(1500).optional(),
});

export async function POST(request: Request) {
  const auth = await requireStaffRolesApi(["operations_admin", "admin", "super_admin"]);
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = createDealSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid deal payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;

  const { data: enq } = await auth.supabase
    .from("enquiries")
    .select(
      "id, property_id, tenant_id, properties(owner_id, broker_id)"
    )
    .eq("id", d.enquiryId)
    .maybeSingle();

  if (!enq) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  const prop = Array.isArray(enq.properties) ? enq.properties[0] : enq.properties;
  const p = prop as { owner_id?: string | null; broker_id?: string | null } | null;

  const { data: activeAssign } = await auth.supabase
    .from("agent_assignments")
    .select("agent_id")
    .eq("enquiry_id", enq.id)
    .eq("is_active", true)
    .maybeSingle();

  const dealCode = generateUniqueDealCode("DEAL");

  const { data: deal, error: dealErr } = await auth.supabase
    .from("deals")
    .insert({
      deal_code: dealCode,
      enquiry_id: enq.id,
      property_id: enq.property_id,
      owner_id: p?.owner_id || null,
      tenant_id: enq.tenant_id || null,
      agent_id: activeAssign?.agent_id || null,
      broker_id: p?.broker_id || null,
      status: "Negotiation",
      created_by: auth.user.id,
      updated_by: auth.user.id,
    })
    .select("*")
    .single();

  if (dealErr) {
    return NextResponse.json({ error: dealErr.message }, { status: 400 });
  }

  await auth.supabase.from("deal_terms").insert({
    deal_id: deal.id,
    agreed_monthly_rent: d.agreedMonthlyRent,
    agreed_security_deposit: d.agreedSecurityDeposit,
    agreed_maintenance: d.agreedMaintenance,
    agreement_duration_months: d.agreementDurationMonths,
    move_in_date: d.moveInDate || null,
    special_clauses: d.specialClauses || null,
    created_by: auth.user.id,
    updated_by: auth.user.id,
  });

  await auth.supabase.from("deal_status_history").insert({
    deal_id: deal.id,
    previous_status: null,
    new_status: "Negotiation",
    note: "Deal initiated from verified enquiry",
    changed_by: auth.user.id,
  });

  await auth.supabase
    .from("enquiries")
    .update({ status: "Negotiation", updated_by: auth.user.id })
    .eq("id", enq.id);

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "deal_created",
    resource_type: "deal",
    resource_id: deal.id,
    details: { deal_code: deal.deal_code, enquiry_id: enq.id },
  });

  return NextResponse.json({ ok: true, deal });
}
