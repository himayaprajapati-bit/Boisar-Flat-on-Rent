import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin-api";

const createOfferSchema = z.object({
  offerName: z.string().min(3).max(140),
  description: z.string().max(400).optional(),
  validFrom: z.string().optional(),
  validUntil: z.string().nullable().optional(),
  locationId: z.string().uuid().nullable().optional(),
  categoryId: z.string().uuid().nullable().optional(),
  applicableParty: z.enum(["owner", "tenant", "both"]),
  discountPercentage: z.number().min(0).max(100).nullable().optional(),
  fixedAmount: z.number().min(0).nullable().optional(),
  eligibilityConditions: z.string().max(400).optional(),
});

const patchOfferSchema = z.object({
  id: z.string().uuid(),
  isActive: z.boolean(),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = createOfferSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid offer payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { data: created, error } = await auth.supabase
    .from("offers")
    .insert({
      offer_name: d.offerName,
      description: d.description || null,
      valid_from: d.validFrom || new Date().toISOString(),
      valid_until: d.validUntil || null,
      location_id: d.locationId || null,
      category_id: d.categoryId || null,
      applicable_party: d.applicableParty,
      discount_percentage: d.discountPercentage ?? null,
      fixed_amount: d.fixedAmount ?? null,
      eligibility_conditions: d.eligibilityConditions || null,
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
    action: "offer_created",
    resource_type: "offer",
    resource_id: created.id,
    details: { offer_name: created.offer_name, party: created.applicable_party },
  });

  return NextResponse.json({ ok: true, offer: created });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = patchOfferSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid offer update." }, { status: 400 });
  }

  const { data: updated, error } = await auth.supabase
    .from("offers")
    .update({ is_active: parsed.data.isActive, updated_by: auth.user.id })
    .eq("id", parsed.data.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "offer_toggled",
    resource_type: "offer",
    resource_id: parsed.data.id,
    details: { is_active: parsed.data.isActive },
  });

  return NextResponse.json({ ok: true, offer: updated });
}
