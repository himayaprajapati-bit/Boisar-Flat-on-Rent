import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/local-db/server";
import { maskPhoneNumber } from "@/lib/utils";
import { invalidateMarketplaceCache } from "@/lib/data/cache";

const mediaImageSchema = z.object({
  storagePath: z.string().min(3),
  imageRole: z.string().min(2),
  isPrimary: z.boolean().optional(),
  exifStripped: z.boolean().optional(),
  watermarked: z.boolean().optional(),
});

const propertySubmitSchema = z
  .object({
    id: z.string().uuid().optional(),
    // Step 1
    title: z.string().min(8).max(160),
    segment: z.enum(["residential", "commercial"]),
    categoryId: z.string().uuid(),
    stateId: z.string().uuid(),
    cityId: z.string().uuid(),
    localityId: z.string().uuid(),
    landmark: z.string().min(3).max(200),
    privateAddress: z.string().min(6).max(400),
    flatOrUnitNumber: z.string().max(60).optional(),
    description: z.string().min(25).max(3000),
    // Step 2
    bedrooms: z.number().int().min(0).max(20),
    bathrooms: z.number().int().min(0).max(20),
    balcony: z.number().int().min(0).max(15),
    kitchen: z.number().int().min(0).max(10),
    drawingRoom: z.number().int().min(0).max(10),
    hall: z.number().int().min(0).max(10),
    furnishing: z.enum(["Unfurnished", "Semi-furnished", "Fully furnished"]),
    facing: z.enum([
      "North",
      "South",
      "East",
      "West",
      "North-East",
      "North-West",
      "South-East",
      "South-West",
    ]),
    kitchenLengthFt: z.number().min(0).max(100).nullable().optional(),
    kitchenWidthFt: z.number().min(0).max(100).nullable().optional(),
    // Step 3
    carpetArea: z.number().positive(),
    builtUpArea: z.number().positive(),
    areaUnit: z.enum(["sq ft", "sq yd", "sq m"]),
    coveredParking: z.number().int().min(0).max(50),
    openParking: z.number().int().min(0).max(50),
    // Step 4
    monthlyRent: z.number().positive(),
    securityDeposit: z.number().min(0),
    maintenanceAmount: z.number().min(0),
    agreementDuration: z.string().min(2).max(80),
    availableFrom: z.string().nullable().optional(),
    availabilityStatus: z.enum([
      "Immediate",
      "Within 15 Days",
      "Next Month",
      "Available",
    ]),
    // Step 5
    images: z.array(mediaImageSchema).min(1, "Upload at least 1 property photo"),
    videoPath: z.string().nullable().optional(),
    floorPlanPath: z.string().nullable().optional(),
    // Step 6
    amenityIds: z.array(z.string().uuid()),
    // Step 7 Declarations
    confirmAccurate: z.literal(true),
    confirmAuthorized: z.literal(true),
    confirmImagesAuthentic: z.literal(true),
    confirmTerms: z.literal(true),
  })
  .refine((d) => d.builtUpArea >= d.carpetArea, {
    message: "Built-up area must be greater than or equal to carpet area.",
    path: ["builtUpArea"],
  });

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);
  const roles = roleRows?.map((r) => r.role) || [];

  const isOwner = roles.includes("owner");
  const isAdmin = roles.includes("admin") || roles.includes("super_admin");
  let brokerId: string | null = null;
  let ownerId: string | null = null;

  if (isOwner) {
    const { data: ownerRow } = await supabase
      .from("owner_profiles")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();
    ownerId = ownerRow?.id || null;
  }

  if (roles.includes("broker")) {
    const { data: brokerRow } = await supabase
      .from("broker_profiles")
      .select("id, approval_status")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!brokerRow || brokerRow.approval_status !== "approved") {
      return NextResponse.json(
        { error: "Only approved brokers can submit listings." },
        { status: 403 }
      );
    }
    brokerId = brokerRow.id;
  }

  if (!isOwner && !brokerId && !isAdmin) {
    return NextResponse.json(
      { error: "Forbidden for current user role." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = propertySubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid property submission." },
      { status: 400 }
    );
  }

  const d = parsed.data;

  // Resolve locality name and user masked contact
  const [{ data: localityRow }, { data: profileRow }] = await Promise.all([
    supabase
      .from("locations")
      .select("name")
      .eq("id", d.localityId)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("mobile")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  const displayLocality = localityRow?.name || "Verified Locality";
  const maskedPhone = maskPhoneNumber(profileRow?.mobile || "9876543200");

  // Editing an eligible existing listing
  if (d.id) {
    const { data: existing } = await supabase
      .from("properties")
      .select("id, status, submitted_by_user_id, property_code")
      .eq("id", d.id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }
    if (existing.submitted_by_user_id !== user.id && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (
      !isAdmin &&
      existing.status !== "pending_review" &&
      existing.status !== "changes_requested"
    ) {
      return NextResponse.json(
        {
          error:
            "Only listings in pending_review or changes_requested status can be edited by submitters.",
        },
        { status: 400 }
      );
    }

    const { error: updErr } = await supabase
      .from("properties")
      .update({
        title: d.title,
        segment: d.segment,
        category_id: d.categoryId,
        state_id: d.stateId,
        city_id: d.cityId,
        locality_id: d.localityId,
        display_locality: displayLocality,
        landmark: d.landmark,
        private_address: d.privateAddress,
        flat_or_unit_number: d.flatOrUnitNumber || null,
        description: d.description,
        bedrooms: d.bedrooms,
        bathrooms: d.bathrooms,
        balcony: d.balcony,
        kitchen: d.kitchen,
        drawing_room: d.drawingRoom,
        hall: d.hall,
        furnishing: d.furnishing,
        facing: d.facing,
        kitchen_length_ft: d.kitchenLengthFt ?? null,
        kitchen_width_ft: d.kitchenWidthFt ?? null,
        carpet_area: d.carpetArea,
        built_up_area: d.builtUpArea,
        area_unit: d.areaUnit,
        covered_parking: d.coveredParking,
        open_parking: d.openParking,
        monthly_rent: d.monthlyRent,
        security_deposit: d.securityDeposit,
        maintenance_amount: d.maintenanceAmount,
        agreement_duration: d.agreementDuration,
        available_from: d.availableFrom || null,
        availability_status: d.availabilityStatus,
        video_path: d.videoPath || null,
        floor_plan_path: d.floorPlanPath || null,
        declaration_confirmed: true,
        status: "pending_review",
        updated_by: user.id,
      })
      .eq("id", existing.id);

    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 400 });
    }

    await supabase.from("property_images").delete().eq("property_id", existing.id);
    await supabase.from("property_images").insert(
      d.images.map((img, idx) => ({
        property_id: existing.id,
        storage_path: img.storagePath,
        image_role: img.imageRole,
        is_primary: idx === 0 || Boolean(img.isPrimary),
        exif_stripped: Boolean(img.exifStripped),
        watermarked: Boolean(img.watermarked),
        sort_order: idx,
        created_by: user.id,
      }))
    );

    await supabase.from("property_amenities").delete().eq("property_id", existing.id);
    if (d.amenityIds.length > 0) {
      await supabase.from("property_amenities").insert(
        d.amenityIds.map((amenityId) => ({
          property_id: existing.id,
          amenity_id: amenityId,
        }))
      );
    }

    invalidateMarketplaceCache("approved_properties");
    return NextResponse.json({
      ok: true,
      id: existing.id,
      propertyCode: existing.property_code,
      status: "pending_review",
    });
  }

  // Create new property in pending_review
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const propertyCode = `FOR-IND-${randomDigits}`;
  const slug = `${propertyCode.toLowerCase()}-${slugify(d.title)}`;

  const { data: created, error: insErr } = await supabase
    .from("properties")
    .insert({
      property_code: propertyCode,
      slug,
      owner_id: ownerId,
      broker_id: brokerId,
      submitted_by_user_id: user.id,
      title: d.title,
      segment: d.segment,
      category_id: d.categoryId,
      state_id: d.stateId,
      city_id: d.cityId,
      locality_id: d.localityId,
      display_locality: displayLocality,
      landmark: d.landmark,
      private_address: d.privateAddress,
      flat_or_unit_number: d.flatOrUnitNumber || null,
      description: d.description,
      bedrooms: d.bedrooms,
      bathrooms: d.bathrooms,
      balcony: d.balcony,
      kitchen: d.kitchen,
      drawing_room: d.drawingRoom,
      hall: d.hall,
      furnishing: d.furnishing,
      facing: d.facing,
      kitchen_length_ft: d.kitchenLengthFt ?? null,
      kitchen_width_ft: d.kitchenWidthFt ?? null,
      carpet_area: d.carpetArea,
      built_up_area: d.builtUpArea,
      area_unit: d.areaUnit,
      covered_parking: d.coveredParking,
      open_parking: d.openParking,
      monthly_rent: d.monthlyRent,
      security_deposit: d.securityDeposit,
      maintenance_amount: d.maintenanceAmount,
      agreement_duration: d.agreementDuration,
      available_from: d.availableFrom || null,
      availability_status: d.availabilityStatus,
      video_path: d.videoPath || null,
      floor_plan_path: d.floorPlanPath || null,
      declaration_confirmed: true,
      status: "pending_review",
      public_contact_mask: maskedPhone,
      is_fictional_demo: false,
      created_by: user.id,
      updated_by: user.id,
    })
    .select("id, property_code")
    .single();

  if (insErr) {
    return NextResponse.json({ error: insErr.message }, { status: 400 });
  }

  await supabase.from("property_images").insert(
    d.images.map((img, idx) => ({
      property_id: created.id,
      storage_path: img.storagePath,
      image_role: img.imageRole,
      is_primary: idx === 0 || Boolean(img.isPrimary),
      exif_stripped: Boolean(img.exifStripped),
      watermarked: Boolean(img.watermarked),
      sort_order: idx,
      created_by: user.id,
    }))
  );

  if (d.amenityIds.length > 0) {
    await supabase.from("property_amenities").insert(
      d.amenityIds.map((amenityId) => ({
        property_id: created.id,
        amenity_id: amenityId,
      }))
    );
  }

  await supabase.from("property_status_history").insert({
    property_id: created.id,
    previous_status: null,
    new_status: "pending_review",
    reason: "Initial property submission",
    changed_by: user.id,
  });

  await supabase.from("notifications").insert({
    user_id: user.id,
    channel: "in_app",
    event_type: "property_submitted",
    title: `Listing ${created.property_code} Submitted`,
    body: `Your property "${d.title}" has been submitted for administrative review.`,
  });

  invalidateMarketplaceCache("approved_properties");
  return NextResponse.json({
    ok: true,
    id: created.id,
    propertyCode: created.property_code,
    status: "pending_review",
  });
}
