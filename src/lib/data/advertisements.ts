import { createClient, createPublicClient } from "@/lib/local-db/server";
import {
  AdvertisementItem,
  AdPlacement,
  AdSectionSlot,
  DashboardAdOrientation,
  computeAdLifecycleStatus,
  detectAdFormatFromUrl,
  matchesRegionTarget,
  pickDashboardAds,
} from "./ad-helpers";
import { PlatformGovernanceConfig } from "@/lib/crm/enterprise-types";

export function mapRowToAd(row: Record<string, unknown>): AdvertisementItem {
  const imageUrl = String(row.image_url || "/images/ads/ad-bank-offer.png");
  const verticalImageUrl = String(
    row.vertical_image_url || row.image_url || "/images/ads/ad-vertical-bank.png"
  );
  const mobileImageUrl = String(row.mobile_image_url || imageUrl);
  const format =
    (row.media_format as "png" | "jpeg" | "webp" | "gif" | undefined) ||
    detectAdFormatFromUrl(imageUrl);

  const approvalStatus =
    (row.approval_status as "pending" | "approved" | "rejected" | undefined) ||
    "approved";
  const isPublished = row.is_published !== false;
  const isEnabled = row.is_enabled !== false && row.is_active !== false;
  const isHeld = Boolean(row.is_held);
  const isArchived = Boolean(row.is_archived);

  const mapped: AdvertisementItem = {
    id: String(row.id),
    campaignCode: String(
      row.campaign_code || `AD-${String(row.id).slice(0, 6).toUpperCase()}`
    ),
    title: String(row.title || "Partner Rental Offer"),
    subtitle: String(row.subtitle || ""),
    sponsorName: String(row.sponsor_name || "Featured Partner (Sample Ad)"),
    advertiserCategory:
      (row.advertiser_category as "agent" | "broker" | "external") || "external",
    advertiserContact: String(row.advertiser_contact || "partner@flatonrent.local"),
    placement: (row.placement as AdPlacement) || "homepage",
    sectionSlot: (row.section_slot as AdSectionSlot) || "any",
    regionSlugs: Array.isArray(row.region_slugs)
      ? row.region_slugs.map(String)
      : ["all"],
    citySlug: String(row.city_slug || ""),
    imageUrl,
    verticalImageUrl,
    mobileImageUrl,
    mediaFormat: format,
    ctaText: String(row.cta_text || "Learn More"),
    targetUrl: String(row.target_url || "/properties"),
    openInNewTab: Boolean(row.open_in_new_tab),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    startDate: String(row.start_date || "2026-01-01"),
    startTime: String(row.start_time || "00:00"),
    endDate: String(row.end_date || "2028-12-31"),
    endTime: String(row.end_time || "23:59"),
    recurrenceType: String(row.recurrence_type || "one_time"),
    priority: (row.priority as "normal" | "high" | "premium") || "normal",
    approvalStatus,
    isPublished,
    isEnabled,
    isHeld,
    isArchived,
    isActive: false,
    rejectionReason: String(row.rejection_reason || ""),
    remarks: String(row.remarks || ""),
    submittedByUserId: row.submitted_by_user_id
      ? String(row.submitted_by_user_id)
      : null,
    impressions: Number(row.impressions ?? 0),
    clicks: Number(row.clicks ?? 0),
    uniqueReach: Number(row.unique_reach ?? 0),
    sortOrder: Number(row.sort_order ?? 0),
    isFictionalDemo: row.is_fictional_demo !== false,
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };

  mapped.isActive =
    row.is_active !== false && computeAdLifecycleStatus(mapped) === "live";
  return mapped;
}

export async function loadPlatformGovernance(): Promise<PlatformGovernanceConfig> {
  const defaults: PlatformGovernanceConfig = {
    maintenanceMode: false,
    registrationOpen: true,
    emergencyStopAds: false,
    allowRegionalAdApproval: false,
    defaultMaxAgentActiveAds: 3,
    defaultMaxCampaignMb: 5,
    gstPercentage: 18,
    gracePeriodDays: 7,
    siteAnnouncementBanner: "",
    heroSubheadingNote: "",
    backupLastExportedAt: null,
  };
  try {
    const db = createPublicClient();
    const { data } = await db
      .from("system_settings")
      .select("value")
      .eq("key", "platform_governance")
      .maybeSingle();

    if (data?.value && typeof data.value === "object") {
      return { ...defaults, ...(data.value as Partial<PlatformGovernanceConfig>) };
    }
  } catch {
    // Fallback cleanly to defaults
  }
  return defaults;
}

export async function loadActiveAdvertisements(
  regionSlug?: string | null
): Promise<AdvertisementItem[]> {
  try {
    const [governance, allAds] = await Promise.all([
      loadPlatformGovernance(),
      loadAllAdvertisements(),
    ]);
    if (governance.emergencyStopAds) return [];

    return allAds.filter(
      (ad) =>
        computeAdLifecycleStatus(ad) === "live" &&
        matchesRegionTarget(ad, regionSlug)
    );
  } catch {
    return [];
  }
}

export async function loadAllAdvertisements(): Promise<AdvertisementItem[]> {
  try {
    const db = createPublicClient();
    const { data, error } = await db
      .from("advertisements")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error || !data) return [];
    return (data as Record<string, unknown>[]).map(mapRowToAd);
  } catch {
    return [];
  }
}

export async function loadDashboardAdOrientation(): Promise<DashboardAdOrientation> {
  try {
    const db = createPublicClient();
    const { data } = await db
      .from("system_settings")
      .select("value")
      .eq("key", "dashboard_ad_config")
      .maybeSingle();

    const orientation = (data?.value as { orientation?: string } | null)
      ?.orientation;
    return orientation === "vertical" ? "vertical" : "horizontal";
  } catch {
    return "horizontal";
  }
}

export async function loadDashboardVisualContext(
  supabase: Awaited<ReturnType<typeof createClient>>,
  avatarPath: string | null | undefined,
  regionSlug?: string | null
): Promise<{
  avatarUrl: string | null;
  dashboardAds: AdvertisementItem[];
  dashboardAdOrientation: DashboardAdOrientation;
}> {
  const [activeAds, orientation, signedAvatar] = await Promise.all([
    loadActiveAdvertisements(regionSlug),
    loadDashboardAdOrientation(),
    avatarPath
      ? supabase.storage
          .from("profile-images")
          .createSignedUrl(avatarPath, 3600)
          .catch(() => ({ data: null }))
      : Promise.resolve({ data: null }),
  ]);

  return {
    avatarUrl: signedAvatar?.data?.signedUrl || null,
    dashboardAds: pickDashboardAds(activeAds, regionSlug),
    dashboardAdOrientation: orientation,
  };
}
