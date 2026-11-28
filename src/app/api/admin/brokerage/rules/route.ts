import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin-api";

const createRuleSchema = z.object({
  ruleName: z.string().min(3).max(120),
  applicableParty: z.enum(["owner", "tenant", "both"]),
  brokerageType: z.enum([
    "standard_one_month",
    "free_offer",
    "discount_10",
    "discount_50",
    "waiver_100",
    "custom_percentage",
    "custom_fixed",
  ]),
  percentageValue: z.number().min(0).max(100).nullable().optional(),
  fixedAmount: z.number().min(0).nullable().optional(),
  isDefault: z.boolean().default(false),
});

const patchRuleSchema = z.object({
  id: z.string().uuid(),
  isActive: z.boolean().optional(),
  isDefault: z.boolean().optional(),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = createRuleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid brokerage rule." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { data: created, error } = await auth.supabase
    .from("brokerage_rules")
    .insert({
      rule_name: d.ruleName,
      applicable_party: d.applicableParty,
      brokerage_type: d.brokerageType,
      percentage_value: d.percentageValue ?? null,
      fixed_amount: d.fixedAmount ?? null,
      is_default: d.isDefault,
      is_active: true,
      created_by: auth.user.id,
      updated_by: auth.user.id,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "brokerage_rule_created",
    resource_type: "brokerage_rule",
    resource_id: created.id,
    details: { rule_name: created.rule_name, party: created.applicable_party },
  });

  return NextResponse.json({ ok: true, rule: created });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = patchRuleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid rule update." }, { status: 400 });
  }

  const updateFields: Record<string, unknown> = { updated_by: auth.user.id };
  if (parsed.data.isActive !== undefined) updateFields.is_active = parsed.data.isActive;
  if (parsed.data.isDefault !== undefined) updateFields.is_default = parsed.data.isDefault;

  const { data: updated, error } = await auth.supabase
    .from("brokerage_rules")
    .update(updateFields)
    .eq("id", parsed.data.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "brokerage_rule_updated",
    resource_type: "brokerage_rule",
    resource_id: parsed.data.id,
    details: updateFields,
  });

  return NextResponse.json({ ok: true, rule: updated });
}
