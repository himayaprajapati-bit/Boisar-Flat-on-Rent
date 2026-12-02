export type AdPlacement =
  | "homepage"
  | "auth_login"
  | "auth_signup"
  | "dashboard"
  | "all";

export type AdSectionSlot =
  | "any"
  | "before_locations"
  | "before_categories"
  | "before_featured"
  | "before_recent"
  | "before_corridors"
  | "before_residential"
  | "before_commercial"
  | "before_offers"
  | "before_how_it_works"
  | "before_testimonials"
  | "before_blogs";

export type DashboardAdOrientation = "horizontal" | "vertical";

export interface AdvertisementItem {
  id: string;
  title: string;
  subtitle: string;
  sponsorName: string;
  placement: AdPlacement;
  sectionSlot: AdSectionSlot;
  imageUrl: string;
  verticalImageUrl: string;
  mediaFormat: "png" | "jpeg" | "webp" | "gif";
  ctaText: string;
  targetUrl: string;
  tags: string[];
  isActive: boolean;
  sortOrder: number;
  isFictionalDemo: boolean;
  updatedAt: string;
}

export function pickHomepageAdForSlot(
  ads: AdvertisementItem[],
  slot: AdSectionSlot,
  fallbackIndex = 0
): AdvertisementItem | null {
  const active = ads.filter(
    (a) =>
      a.isActive && (a.placement === "homepage" || a.placement === "all")
  );
  if (active.length === 0) return null;

  const exact = active.find((a) => a.sectionSlot === slot);
  if (exact) return exact;

  const rotating = active.filter((a) => a.sectionSlot === "any");
  const pool = rotating.length > 0 ? rotating : active;
  return pool[fallbackIndex % pool.length] || null;
}

export function pickAuthPosterAd(
  ads: AdvertisementItem[],
  mode: "login" | "signup"
): AdvertisementItem | null {
  const targetPlacement: AdPlacement =
    mode === "login" ? "auth_login" : "auth_signup";
  const exact = ads.find(
    (a) => a.isActive && a.placement === targetPlacement
  );
  if (exact) return exact;

  return (
    ads.find((a) => a.isActive && a.placement === "all") ||
    ads.find((a) => a.isActive) ||
    null
  );
}

export function pickDashboardAds(ads: AdvertisementItem[]): AdvertisementItem[] {
  const dashboardAds = ads.filter(
    (a) =>
      a.isActive && (a.placement === "dashboard" || a.placement === "all")
  );
  if (dashboardAds.length > 0) return dashboardAds;
  return ads.filter((a) => a.isActive).slice(0, 2);
}

export function detectAdFormatFromUrl(url: string): "png" | "jpeg" | "webp" | "gif" {
  const lower = url.toLowerCase();
  if (lower.endsWith(".gif")) return "gif";
  if (lower.endsWith(".webp")) return "webp";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "jpeg";
  return "png";
}
