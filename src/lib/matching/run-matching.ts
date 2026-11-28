import type { LocalDbClient } from "@/lib/local-db/server";
import {
  DEFAULT_MATCH_WEIGHTS,
  MatchWeights,
  MatchableProperty,
  MatchableRequirement,
  findGenuineMatches,
} from "./engine";

async function loadConfiguredWeights(supabase: LocalDbClient): Promise<MatchWeights> {
  const { data } = await supabase
    .from("system_settings")
    .select("value")
    .eq("key", "matching_weights")
    .maybeSingle();

  if (data?.value && typeof data.value === "object") {
    return { ...DEFAULT_MATCH_WEIGHTS, ...(data.value as Partial<MatchWeights>) };
  }
  return DEFAULT_MATCH_WEIGHTS;
}

async function loadApprovedMatchableProperties(
  supabase: LocalDbClient
): Promise<MatchableProperty[]> {
  const { data: props } = await supabase
    .from("properties")
    .select(
      "id, property_code, status, segment, category_id, state_id, city_id, locality_id, monthly_rent, bedrooms, bathrooms, furnishing, carpet_area, covered_parking, open_parking, availability_status, property_amenities(amenity_id)"
    )
    .eq("status", "approved")
    .is("deleted_at", null);

  if (!props) return [];

  return props.map((p) => {
    const amList = Array.isArray(p.property_amenities) ? p.property_amenities : [];
    return {
      id: p.id,
      propertyCode: p.property_code,
      status: p.status,
      segment: p.segment as "residential" | "commercial",
      categoryId: p.category_id,
      stateId: p.state_id,
      cityId: p.city_id,
      localityId: p.locality_id,
      monthlyRent: Number(p.monthly_rent),
      bedrooms: p.bedrooms,
      bathrooms: p.bathrooms,
      furnishing: p.furnishing,
      carpetArea: Number(p.carpet_area),
      coveredParking: p.covered_parking,
      openParking: p.open_parking,
      availabilityStatus: p.availability_status,
      amenityIds: amList.map((a) => (a as { amenity_id: string }).amenity_id),
    };
  });
}

export async function runMatchingForRequirement(
  supabase: LocalDbClient,
  requirementId: string
) {
  const { data: reqRow } = await supabase
    .from("tenant_requirements")
    .select(
      "id, segment, category_id, min_rent, max_rent, min_bedrooms, min_bathrooms, furnishing_preference, min_area, parking_required, required_amenity_ids, tenant_requirement_locations(location_id)"
    )
    .eq("id", requirementId)
    .eq("is_active", true)
    .is("deleted_at", null)
    .maybeSingle();

  if (!reqRow) return [];

  const locs = Array.isArray(reqRow.tenant_requirement_locations)
    ? reqRow.tenant_requirement_locations
    : [];

  const req: MatchableRequirement = {
    id: reqRow.id,
    segment: reqRow.segment as "residential" | "commercial",
    categoryId: reqRow.category_id,
    minRent: Number(reqRow.min_rent),
    maxRent: Number(reqRow.max_rent),
    preferredLocationIds: locs.map((l) => (l as { location_id: string }).location_id),
    minBedrooms: reqRow.min_bedrooms ?? 0,
    minBathrooms: reqRow.min_bathrooms ?? 1,
    furnishingPreference: reqRow.furnishing_preference,
    minArea: reqRow.min_area ? Number(reqRow.min_area) : null,
    parkingRequired: Boolean(reqRow.parking_required),
    requiredAmenityIds: reqRow.required_amenity_ids || [],
  };

  const [weights, approvedProps] = await Promise.all([
    loadConfiguredWeights(supabase),
    loadApprovedMatchableProperties(supabase),
  ]);

  const matches = findGenuineMatches(req, approvedProps, weights);

  // Sync property_matches honestly
  await supabase
    .from("property_matches")
    .delete()
    .eq("requirement_id", requirementId);

  if (matches.length > 0) {
    await supabase.from("property_matches").insert(
      matches.map((m) => ({
        requirement_id: requirementId,
        property_id: m.propertyId,
        match_score: m.score,
        score_breakdown: m.breakdown,
      }))
    );
  }

  return matches;
}

export async function triggerWaitlistMatchesForApprovedProperty(
  supabase: LocalDbClient,
  propertyId: string
): Promise<number> {
  const approvedProps = await loadApprovedMatchableProperties(supabase);
  const prop = approvedProps.find((p) => p.id === propertyId);
  if (!prop) return 0;

  const [weights, reqRes] = await Promise.all([
    loadConfiguredWeights(supabase),
    supabase
      .from("tenant_requirements")
      .select(
        "id, tenant_id, segment, category_id, min_rent, max_rent, min_bedrooms, min_bathrooms, furnishing_preference, min_area, parking_required, required_amenity_ids, waitlist_opt_in, tenant_profiles(user_id), tenant_requirement_locations(location_id)"
      )
      .eq("is_active", true)
      .eq("waitlist_opt_in", true)
      .is("deleted_at", null),
  ]);

  if (!reqRes.data || reqRes.data.length === 0) return 0;

  let notifiedCount = 0;
  for (const r of reqRes.data) {
    const locs = Array.isArray(r.tenant_requirement_locations)
      ? r.tenant_requirement_locations
      : [];
    const req: MatchableRequirement = {
      id: r.id,
      segment: r.segment as "residential" | "commercial",
      categoryId: r.category_id,
      minRent: Number(r.min_rent),
      maxRent: Number(r.max_rent),
      preferredLocationIds: locs.map((l) => (l as { location_id: string }).location_id),
      minBedrooms: r.min_bedrooms ?? 0,
      minBathrooms: r.min_bathrooms ?? 1,
      furnishingPreference: r.furnishing_preference,
      minArea: r.min_area ? Number(r.min_area) : null,
      parkingRequired: Boolean(r.parking_required),
      requiredAmenityIds: r.required_amenity_ids || [],
    };

    const matches = findGenuineMatches(req, [prop], weights);
    if (matches.length === 0) continue;

    const match = matches[0];
    await supabase.from("property_matches").upsert(
      {
        requirement_id: r.id,
        property_id: prop.id,
        match_score: match.score,
        score_breakdown: match.breakdown,
        notified_at: new Date().toISOString(),
      },
      { onConflict: "requirement_id,property_id" }
    );

    const tenantProf = Array.isArray(r.tenant_profiles)
      ? r.tenant_profiles[0]
      : r.tenant_profiles;
    const tenantUserId = (tenantProf as { user_id?: string } | null)?.user_id;

    if (tenantUserId) {
      await supabase.from("notifications").insert({
        user_id: tenantUserId,
        channel: "in_app",
        event_type: "waitlist_property_matched",
        title: `Waitlist Match (${match.score}%): ${prop.propertyCode}`,
        body: `A newly approved property (${prop.propertyCode}) matches your saved rental requirement.`,
        metadata: { property_id: prop.id, requirement_id: r.id, score: match.score },
      });
      notifiedCount += 1;
    }
  }

  return notifiedCount;
}
