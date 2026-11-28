import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/local-db/server";

const requirementSchema = z
  .object({
    id: z.string().uuid().optional(),
    segment: z.enum(["residential", "commercial"]),
    categoryId: z.string().uuid().nullable().optional(),
    minRent: z.number().min(0),
    maxRent: z.number().positive(),
    locationIds: z.array(z.string().uuid()).min(1, "Select at least one location"),
    minBedrooms: z.number().int().min(0),
    minBathrooms: z.number().int().min(1),
    furnishingPreference: z
      .enum(["Unfurnished", "Semi-furnished", "Fully furnished"])
      .nullable()
      .optional(),
    minArea: z.number().min(0).nullable().optional(),
    balconyRequired: z.boolean(),
    kitchenRequired: z.boolean(),
    facingPreference: z
      .enum([
        "North",
        "South",
        "East",
        "West",
        "North-East",
        "North-West",
        "South-East",
        "South-West",
      ])
      .nullable()
      .optional(),
    parkingRequired: z.boolean(),
    agreementDuration: z.string().min(2),
    preferredMoveIn: z.string().nullable().optional(),
    requiredAmenityIds: z.array(z.string().uuid()),
    additionalNotes: z.string().max(1000).optional(),
    waitlistOptIn: z.boolean(),
  })
  .refine((d) => d.maxRent >= d.minRent, {
    message: "Maximum rent must be greater than or equal to minimum rent.",
    path: ["maxRent"],
  });

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = requirementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid requirement input." },
      { status: 400 }
    );
  }

  const d = parsed.data;

  // Ensure tenant_profile row exists
  let { data: tenantRow } = await supabase
    .from("tenant_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!tenantRow) {
    const { data: created, error: createErr } = await supabase
      .from("tenant_profiles")
      .insert({ user_id: user.id, created_by: user.id })
      .select("id")
      .single();
    if (createErr) {
      return NextResponse.json({ error: createErr.message }, { status: 400 });
    }
    tenantRow = created;
  }

  const payload = {
    tenant_id: tenantRow.id,
    segment: d.segment,
    category_id: d.categoryId || null,
    min_rent: d.minRent,
    max_rent: d.maxRent,
    min_bedrooms: d.minBedrooms,
    min_bathrooms: d.minBathrooms,
    furnishing_preference: d.furnishingPreference || null,
    min_area: d.minArea || null,
    balcony_required: d.balconyRequired,
    kitchen_required: d.kitchenRequired,
    facing_preference: d.facingPreference || null,
    parking_required: d.parkingRequired,
    agreement_duration: d.agreementDuration,
    preferred_move_in: d.preferredMoveIn || null,
    required_amenity_ids: d.requiredAmenityIds,
    additional_notes: d.additionalNotes || null,
    waitlist_opt_in: d.waitlistOptIn,
    is_active: true,
    updated_by: user.id,
  };

  let reqId = d.id;
  if (reqId) {
    const { error: updErr } = await supabase
      .from("tenant_requirements")
      .update(payload)
      .eq("id", reqId)
      .eq("tenant_id", tenantRow.id);
    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 400 });
    }
    await supabase
      .from("tenant_requirement_locations")
      .delete()
      .eq("requirement_id", reqId);
  } else {
    const { data: inserted, error: insErr } = await supabase
      .from("tenant_requirements")
      .insert({ ...payload, created_by: user.id })
      .select("id")
      .single();
    if (insErr) {
      return NextResponse.json({ error: insErr.message }, { status: 400 });
    }
    reqId = inserted.id;
  }

  const locInserts = d.locationIds.map((locId) => ({
    requirement_id: reqId!,
    location_id: locId,
  }));
  const { error: locErr } = await supabase
    .from("tenant_requirement_locations")
    .insert(locInserts);

  if (locErr) {
    return NextResponse.json({ error: locErr.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, id: reqId });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Requirement id is required." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: tenantRow } = await supabase
    .from("tenant_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!tenantRow) {
    return NextResponse.json({ error: "Tenant profile not found." }, { status: 404 });
  }

  const { error } = await supabase
    .from("tenant_requirements")
    .update({ deleted_at: new Date().toISOString(), is_active: false })
    .eq("id", id)
    .eq("tenant_id", tenantRow.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
