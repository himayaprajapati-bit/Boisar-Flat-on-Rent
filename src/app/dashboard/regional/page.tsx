import { createClient } from "@/lib/local-db/server";
import { requireRole } from "@/lib/auth/session";
import { getLocalDb } from "@/lib/local-db/store";
import { loadDashboardVisualContext } from "@/lib/data/advertisements";
import {
  RegionalDashboardClient,
  RegionalDashboardData,
} from "@/components/dashboard/regional/RegionalDashboardClient";
import { computeAdLifecycleStatus, matchesRegionTarget } from "@/lib/data/ad-helpers";
import { loadAllAdvertisements } from "@/lib/data/advertisements";

export const dynamic = "force-dynamic";

export default async function RegionalDashboardPage() {
  const ctx = await requireRole(["regional_admin", "operations_admin", "admin"]);
  const supabase = await createClient();
  const db = getLocalDb();

  const assignment = db.regional_admin_assignments.find(
    (a) => String(a.user_id) === ctx.userId && a.is_active !== false
  );
  const assignedRegions = Array.isArray(assignment?.region_slugs)
    ? assignment.region_slugs.map(String)
    : ctx.role === "super_admin"
    ? ["all"]
    : ["palghar-district"];

  const primaryRegion = assignedRegions[0] || "palghar-district";
  const isAllRegions = assignedRegions.includes("all") || ctx.role === "super_admin";

  const locById = new Map(db.locations.map((l) => [String(l.id), l]));

  const regionalProperties = db.properties
    .filter((p) => !p.deleted_at)
    .filter((p) => {
      if (isAllRegions) return true;
      const city = locById.get(String(p.city_id));
      const state = locById.get(String(p.state_id));
      return (
        assignedRegions.includes(String(city?.slug || "")) ||
        assignedRegions.includes(String(state?.slug || ""))
      );
    })
    .map((p) => ({
      id: String(p.id),
      propertyCode: String(p.property_code),
      title: String(p.title),
      displayLocality: String(p.display_locality),
      monthlyRent: Number(p.monthly_rent ?? 0),
      status: String(p.status),
    }));

  const regionalLeads = (db.crm_leads || [])
    .filter((l) => isAllRegions || assignedRegions.includes(String(l.region_slug)))
    .map((l) => ({
      id: String(l.id),
      leadCode: String(l.lead_code),
      leadName: String(l.lead_name),
      regionSlug: String(l.region_slug),
      propertyTitle: String(l.property_title || ""),
      stage: String(l.stage),
      assignedAgentName: String(l.assigned_agent_name || ""),
    }));

  const allAds = await loadAllAdvertisements();
  const regionalAds = allAds
    .filter((ad) => isAllRegions || matchesRegionTarget(ad, primaryRegion))
    .map((ad) => ({
      id: ad.id,
      campaignCode: ad.campaignCode,
      title: ad.title,
      sponsorName: ad.sponsorName,
      regionSlugs: ad.regionSlugs,
      status: computeAdLifecycleStatus(ad),
      impressions: ad.impressions,
      clicks: ad.clicks,
    }));

  const prof = db.profiles.find((p) => String(p.id) === ctx.userId);
  const visualCtx = await loadDashboardVisualContext(
    supabase,
    prof?.avatar_path ? String(prof.avatar_path) : null,
    isAllRegions ? null : primaryRegion
  );

  const data: RegionalDashboardData = {
    fullName: ctx.fullName,
    email: ctx.email,
    avatarUrl: visualCtx.avatarUrl,
    assignedRegions,
    userLimit: Number(assignment?.user_limit ?? 500),
    canApproveAds: Boolean(assignment?.can_approve_ads),
    canApproveListings: assignment?.can_approve_listings !== false,
    dashboardAds: visualCtx.dashboardAds,
    dashboardAdOrientation: visualCtx.dashboardAdOrientation,
    properties: regionalProperties,
    leads: regionalLeads,
    ads: regionalAds,
    plans: (db.subscription_plans || []).map((p) => ({
      id: String(p.id),
      name: String(p.name),
      priceInr: Number(p.price_inr),
      billingLabel: String(p.billing_label),
      maxListings: Number(p.max_active_listings),
    })),
  };

  return <RegionalDashboardClient data={data} />;
}
