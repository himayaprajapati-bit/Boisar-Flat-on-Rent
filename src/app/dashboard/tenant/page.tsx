import { createClient } from "@/lib/local-db/server";
import { requireRole } from "@/lib/auth/session";
import { loadPlatformTaxonomies } from "@/lib/data/taxonomies";
import {
  TenantDashboardClient,
  TenantDashboardData,
} from "@/components/dashboard/tenant/TenantDashboardClient";
import { SavedRequirementItem } from "@/components/dashboard/tenant/TenantRequirementWizard";
import { loadDashboardVisualContext } from "@/lib/data/advertisements";

export default async function TenantDashboardPage() {
  const ctx = await requireRole(["tenant"]);
  const supabase = await createClient();
  const taxonomies = await loadPlatformTaxonomies();

  let dbConnected = taxonomies.fromDatabase;
  let profileRow: {
    full_name?: string;
    mobile?: string | null;
    preferred_contact_method?: string | null;
    avatar_path?: string | null;
  } | null = null;

  let tenantRow: {
    id?: string;
    occupation?: string | null;
    company_or_business?: string | null;
    family_composition?: string | null;
    adults_count?: number;
    children_count?: number;
  } | null = null;

  const { data: prof, error: profErr } = await supabase
    .from("profiles")
    .select("full_name, mobile, preferred_contact_method, avatar_path")
    .eq("id", ctx.userId)
    .maybeSingle();

  if (profErr) {
    dbConnected = false;
  } else {
    profileRow = prof;
    const { data: tRow } = await supabase
      .from("tenant_profiles")
      .select(
        "id, occupation, company_or_business, family_composition, adults_count, children_count"
      )
      .eq("user_id", ctx.userId)
      .maybeSingle();
    tenantRow = tRow;
  }

  let requirements: SavedRequirementItem[] = [];
  let matches: TenantDashboardData["matches"] = [];
  let savedProperties: TenantDashboardData["savedProperties"] = [];
  let enquiries: TenantDashboardData["enquiries"] = [];
  let deals: TenantDashboardData["deals"] = [];
  let brokerageEntries: TenantDashboardData["brokerageEntries"] = [];
  let notifications: TenantDashboardData["notifications"] = [];

  if (dbConnected && tenantRow?.id) {
    const [reqRes, savedRes, enqRes, dealRes, brokRes, notifRes] =
      await Promise.all([
        supabase
          .from("tenant_requirements")
          .select(
            "id, segment, category_id, min_rent, max_rent, min_bedrooms, min_bathrooms, furnishing_preference, min_area, balcony_required, kitchen_required, facing_preference, parking_required, agreement_duration, preferred_move_in, required_amenity_ids, additional_notes, waitlist_opt_in, property_categories(name), tenant_requirement_locations(location_id, locations(name))"
          )
          .eq("tenant_id", tenantRow.id)
          .is("deleted_at", null)
          .order("created_at", { ascending: false }),
        supabase
          .from("saved_properties")
          .select(
            "id, properties(property_code, slug, title, display_locality, monthly_rent)"
          )
          .eq("tenant_id", tenantRow.id),
        supabase
          .from("enquiries")
          .select(
            "id, enquiry_code, status, preferred_visit_date, properties(title)"
          )
          .eq("inquirer_user_id", ctx.userId)
          .order("created_at", { ascending: false }),
        supabase
          .from("deals")
          .select(
            "id, deal_code, status, properties(title), deal_terms(agreed_monthly_rent)"
          )
          .eq("tenant_id", tenantRow.id)
          .order("updated_at", { ascending: false }),
        supabase
          .from("brokerage_entries")
          .select(
            "id, original_amount, discount_amount, waiver_amount, final_payable_amount, amount_received, collection_status, deals(deal_code)"
          )
          .eq("party_user_id", ctx.userId)
          .eq("party_type", "tenant"),
        supabase
          .from("notifications")
          .select("id, title, body, created_at")
          .eq("user_id", ctx.userId)
          .order("created_at", { ascending: false })
          .limit(20),
      ]);

    if (reqRes.data) {
      requirements = reqRes.data.map((r) => {
        const cat = Array.isArray(r.property_categories)
          ? r.property_categories[0]
          : r.property_categories;
        const locs = Array.isArray(r.tenant_requirement_locations)
          ? r.tenant_requirement_locations
          : [];
        return {
          id: r.id,
          segment: r.segment as "residential" | "commercial",
          categoryId: r.category_id,
          categoryName: (cat as { name?: string } | null)?.name || "Any Category",
          minRent: Number(r.min_rent),
          maxRent: Number(r.max_rent),
          locationIds: locs.map((l) => l.location_id),
          locationNames: locs.map((l) => {
            const inner = Array.isArray(l.locations) ? l.locations[0] : l.locations;
            return (inner as { name?: string } | null)?.name || "Locality";
          }),
          minBedrooms: r.min_bedrooms ?? 0,
          minBathrooms: r.min_bathrooms ?? 1,
          furnishingPreference: r.furnishing_preference,
          minArea: r.min_area ? Number(r.min_area) : null,
          balconyRequired: Boolean(r.balcony_required),
          kitchenRequired: Boolean(r.kitchen_required),
          facingPreference: r.facing_preference,
          parkingRequired: Boolean(r.parking_required),
          agreementDuration: r.agreement_duration || "11 months",
          preferredMoveIn: r.preferred_move_in,
          requiredAmenityIds: r.required_amenity_ids || [],
          additionalNotes: r.additional_notes || "",
          waitlistOptIn: Boolean(r.waitlist_opt_in),
        };
      });

      if (requirements.length > 0) {
        const reqIds = requirements.map((q) => q.id);
        const { data: matchRows } = await supabase
          .from("property_matches")
          .select(
            "id, match_score, properties(property_code, slug, title, display_locality, monthly_rent)"
          )
          .in("requirement_id", reqIds)
          .order("match_score", { ascending: false });

        if (matchRows) {
          matches = matchRows.map((m) => {
            const p = Array.isArray(m.properties) ? m.properties[0] : m.properties;
            const prop = p as {
              property_code?: string;
              slug?: string;
              title?: string;
              display_locality?: string;
              monthly_rent?: number;
            } | null;
            return {
              id: m.id,
              score: Number(m.match_score),
              propertyCode: prop?.property_code || "",
              propertySlug: prop?.slug || "",
              title: prop?.title || "Property",
              displayLocality: prop?.display_locality || "",
              monthlyRent: Number(prop?.monthly_rent || 0),
            };
          });
        }
      }
    }

    if (savedRes.data) {
      savedProperties = savedRes.data.map((s) => {
        const p = Array.isArray(s.properties) ? s.properties[0] : s.properties;
        const prop = p as {
          property_code?: string;
          slug?: string;
          title?: string;
          display_locality?: string;
          monthly_rent?: number;
        } | null;
        return {
          id: s.id,
          propertyCode: prop?.property_code || "",
          propertySlug: prop?.slug || "",
          title: prop?.title || "Property",
          displayLocality: prop?.display_locality || "",
          monthlyRent: Number(prop?.monthly_rent || 0),
        };
      });
    }

    if (enqRes.data) {
      enquiries = enqRes.data.map((e) => {
        const p = Array.isArray(e.properties) ? e.properties[0] : e.properties;
        return {
          id: e.id,
          enquiryCode: e.enquiry_code,
          propertyTitle: (p as { title?: string } | null)?.title || "Property",
          status: e.status,
          preferredVisitDate: e.preferred_visit_date,
        };
      });
    }

    if (dealRes.data) {
      deals = dealRes.data.map((d) => {
        const p = Array.isArray(d.properties) ? d.properties[0] : d.properties;
        const t = Array.isArray(d.deal_terms) ? d.deal_terms[0] : d.deal_terms;
        return {
          id: d.id,
          dealCode: d.deal_code,
          propertyTitle: (p as { title?: string } | null)?.title || "Property",
          status: d.status,
          agreedRent: (t as { agreed_monthly_rent?: number } | null)?.agreed_monthly_rent
            ? Number((t as { agreed_monthly_rent?: number }).agreed_monthly_rent)
            : null,
        };
      });
    }

    if (brokRes.data) {
      brokerageEntries = brokRes.data.map((b) => {
        const d = Array.isArray(b.deals) ? b.deals[0] : b.deals;
        return {
          id: b.id,
          dealCode: (d as { deal_code?: string } | null)?.deal_code || "Deal",
          originalAmount: Number(b.original_amount),
          discountAmount: Number(b.discount_amount),
          waiverAmount: Number(b.waiver_amount),
          finalPayable: Number(b.final_payable_amount),
          amountReceived: Number(b.amount_received),
          collectionStatus: b.collection_status,
        };
      });
    }

    if (notifRes.data) {
      notifications = notifRes.data.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        createdAt: n.created_at,
      }));
    }
  }

  const preferred =
    profileRow?.preferred_contact_method === "whatsapp" ||
    profileRow?.preferred_contact_method === "email"
      ? profileRow.preferred_contact_method
      : "phone";

  const visualCtx = await loadDashboardVisualContext(
    supabase,
    profileRow?.avatar_path
  );

  const data: TenantDashboardData = {
    fullName: profileRow?.full_name || ctx.fullName,
    email: ctx.email,
    avatarUrl: visualCtx.avatarUrl,
    dashboardAds: visualCtx.dashboardAds,
    dashboardAdOrientation: visualCtx.dashboardAdOrientation,
    dbConnected,
    initialProfile: {
      email: ctx.email,
      fullName: profileRow?.full_name || ctx.fullName,
      mobile: profileRow?.mobile || "",
      preferredContactMethod: preferred,
      avatarPath: profileRow?.avatar_path || null,
      occupation: tenantRow?.occupation || "",
      companyOrBusiness: tenantRow?.company_or_business || "",
      familyComposition: tenantRow?.family_composition || "Working Professionals",
      adultsCount: tenantRow?.adults_count ?? 1,
      childrenCount: tenantRow?.children_count ?? 0,
    },
    locations: taxonomies.locations,
    categories: taxonomies.categories,
    amenities: taxonomies.amenities,
    requirements,
    matches,
    savedProperties,
    enquiries,
    deals,
    brokerageEntries,
    notifications,
  };

  return <TenantDashboardClient data={data} />;
}
