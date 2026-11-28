import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin-api";
import { BrokerageType, calculatePartyBrokerage } from "@/lib/brokerage/calculator";

const partyConfigSchema = z.object({
  brokerageType: z.enum([
    "standard_one_month",
    "free_offer",
    "discount_10",
    "discount_50",
    "waiver_100",
    "custom_percentage",
    "custom_fixed",
  ]),
  customPercentage: z.number().min(0).max(100).nullable().optional(),
  customFixedAmount: z.number().min(0).nullable().optional(),
  offerId: z.string().uuid().nullable().optional(),
  reason: z.string().max(400).optional(),
});

const createEntriesSchema = z.object({
  dealId: z.string().uuid(),
  owner: partyConfigSchema,
  tenant: partyConfigSchema,
});

function requiresReason(t: BrokerageType): boolean {
  return t !== "standard_one_month";
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = createEntriesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid brokerage entry request." },
      { status: 400 }
    );
  }

  const { dealId, owner, tenant } = parsed.data;

  if (
    (requiresReason(owner.brokerageType) && (!owner.reason || owner.reason.trim().length < 4)) ||
    (requiresReason(tenant.brokerageType) && (!tenant.reason || tenant.reason.trim().length < 4))
  ) {
    return NextResponse.json(
      {
        error:
          "An explicit explanation (reason) is required whenever a discount, waiver, or custom brokerage amount is applied.",
      },
      { status: 400 }
    );
  }

  const { data: deal, error: dealErr } = await auth.supabase
    .from("deals")
    .select(
      "id, deal_code, owner_profiles(user_id), tenant_profiles(user_id), deal_terms(agreed_monthly_rent), properties(monthly_rent)"
    )
    .eq("id", dealId)
    .maybeSingle();

  if (dealErr || !deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  const terms = Array.isArray(deal.deal_terms) ? deal.deal_terms[0] : deal.deal_terms;
  const prop = Array.isArray(deal.properties) ? deal.properties[0] : deal.properties;
  const monthlyRent = Number(
    (terms as { agreed_monthly_rent?: number } | null)?.agreed_monthly_rent ||
      (prop as { monthly_rent?: number } | null)?.monthly_rent ||
      0
  );

  if (!(monthlyRent > 0)) {
    return NextResponse.json(
      { error: "Agreed monthly rent could not be determined for this deal." },
      { status: 400 }
    );
  }

  const ownerProf = Array.isArray(deal.owner_profiles)
    ? deal.owner_profiles[0]
    : deal.owner_profiles;
  const tenantProf = Array.isArray(deal.tenant_profiles)
    ? deal.tenant_profiles[0]
    : deal.tenant_profiles;

  const partyConfigs = [
    {
      partyType: "owner" as const,
      partyUserId: (ownerProf as { user_id?: string } | null)?.user_id || null,
      cfg: owner,
    },
    {
      partyType: "tenant" as const,
      partyUserId: (tenantProf as { user_id?: string } | null)?.user_id || null,
      cfg: tenant,
    },
  ];

  const createdEntries = [];
  for (const item of partyConfigs) {
    let offerDiscountPct: number | null = null;
    let offerFixedDiscount: number | null = null;
    if (item.cfg.offerId) {
      const { data: offerRow } = await auth.supabase
        .from("offers")
        .select("discount_percentage, fixed_amount, is_active")
        .eq("id", item.cfg.offerId)
        .maybeSingle();
      if (offerRow && offerRow.is_active) {
        offerDiscountPct = offerRow.discount_percentage
          ? Number(offerRow.discount_percentage)
          : null;
        offerFixedDiscount = offerRow.fixed_amount ? Number(offerRow.fixed_amount) : null;
      }
    }

    const calc = calculatePartyBrokerage({
      monthlyRent,
      brokerageType: item.cfg.brokerageType,
      customPercentage: item.cfg.customPercentage,
      customFixedAmount: item.cfg.customFixedAmount,
      offerDiscountPercentage: offerDiscountPct,
      offerFixedDiscount,
    });

    const { data: entry, error: entryErr } = await auth.supabase
      .from("brokerage_entries")
      .insert({
        deal_id: deal.id,
        party_type: item.partyType,
        party_user_id: item.partyUserId,
        offer_id: item.cfg.offerId || null,
        brokerage_type: item.cfg.brokerageType,
        original_amount: calc.originalAmount,
        discount_amount: calc.discountAmount,
        waiver_amount: calc.waiverAmount,
        final_payable_amount: calc.finalPayableAmount,
        amount_received: 0,
        collection_status: calc.initialCollectionStatus,
        adjustment_reason: item.cfg.reason || null,
        created_by: auth.user.id,
        updated_by: auth.user.id,
      })
      .select("*")
      .single();

    if (entryErr) {
      return NextResponse.json({ error: entryErr.message }, { status: 400 });
    }

    createdEntries.push(entry);

    // Append immutable ledger entries
    await auth.supabase.from("financial_ledger").insert({
      brokerage_entry_id: entry.id,
      deal_id: deal.id,
      entry_type: "charge",
      amount: calc.originalAmount,
      reason: `Standard 1-month rent base charge for ${item.partyType} on ${deal.deal_code}`,
      actor_id: auth.user.id,
    });

    if (calc.discountAmount > 0) {
      await auth.supabase.from("financial_ledger").insert({
        brokerage_entry_id: entry.id,
        deal_id: deal.id,
        entry_type: "discount",
        amount: -calc.discountAmount,
        reason: item.cfg.reason || "Configured discount applied",
        actor_id: auth.user.id,
      });
    }

    if (calc.waiverAmount > 0) {
      await auth.supabase.from("financial_ledger").insert({
        brokerage_entry_id: entry.id,
        deal_id: deal.id,
        entry_type: "waiver",
        amount: -calc.waiverAmount,
        reason: item.cfg.reason || "100% brokerage waiver applied",
        actor_id: auth.user.id,
      });
    }
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "brokerage_entries_created",
    resource_type: "deal",
    resource_id: deal.id,
    details: { deal_code: deal.deal_code, monthly_rent: monthlyRent },
  });

  return NextResponse.json({ ok: true, entries: createdEntries });
}
