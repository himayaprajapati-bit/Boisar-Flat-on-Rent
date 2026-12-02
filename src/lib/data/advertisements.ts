import { createClient, createPublicClient } from "@/lib/local-db/server";
import {
  AdvertisementItem,
  AdPlacement,
  AdSectionSlot,
  DashboardAdOrientation,
  detectAdFormatFromUrl,
  pickDashboardAds,
} from "./ad-helpers";

function mapRowToAd(row: Record<string, unknown>): AdvertisementItem {
  const imageUrl = String(row.image_url || "/images/ads/ad-bank-offer.png");
  const verticalImageUrl = String(
    row.vertical_image_url || row.image_url || "/images/ads/ad-vertical-bank.png"
  );
  const format =
    (row.media_format as "png" | "jpeg" | "webp" | "gif" | undefined) ||
    detectAdFormatFromUrl(imageUrl);

  return {
    id: String(row.id),
    title: String(row.title || "Partner Rental Offer"),
    subtitle: String(row.subtitle || ""),
    sponsorName: String(row.sponsor_name || "Featured Partner (Sample Ad)"),
    placement: (row.placement as AdPlacement) || "homepage",
    sectionSlot: (row.section_slot as AdSectionSlot) || "any",
    imageUrl,
    verticalImageUrl,
    mediaFormat: format,
    ctaText: String(row.cta_text || "Learn More"),
    targetUrl: String(row.target_url || "/properties"),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    isActive: row.is_active !== false,
    sortOrder: Number(row.sort_order ?? 0),
    isFictionalDemo: row.is_fictional_demo !== false,
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

export async function loadActiveAdvertisements(): Promise<AdvertisementItem[]> {
  try {
    const db = createPublicClient();
    const { data, error } = await db
      .from("advertisements")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data) return [];
    return (data as Record<string, unknown>[]).map(mapRowToAd);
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
  avatarPath: string | null | undefined
): Promise<{
  avatarUrl: string | null;
  dashboardAds: AdvertisementItem[];
  dashboardAdOrientation: DashboardAdOrientation;
}> {
  const [activeAds, orientation, signedAvatar] = await Promise.all([
    loadActiveAdvertisements(),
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
    dashboardAds: pickDashboardAds(activeAds),
    dashboardAdOrientation: orientation,
  };
}
