export type AdPlacement =
  | "homepage"
  | "auth_login"
  | "auth_signup"
  | "dashboard"
  | "both"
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
  campaignCode: string;
  title: string;
  subtitle: string;
  sponsorName: string;
  advertiserCategory: "agent" | "broker" | "external";
  advertiserContact: string;
  placement: AdPlacement;
  sectionSlot: AdSectionSlot;
  regionSlugs: string[];
  citySlug: string;
  imageUrl: string;
  verticalImageUrl: string;
  mobileImageUrl: string;
  mediaFormat: "png" | "jpeg" | "webp" | "gif";
  ctaText: string;
  targetUrl: string;
  openInNewTab: boolean;
  tags: string[];
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  recurrenceType: string;
  priority: "normal" | "high" | "premium";
  approvalStatus: "pending" | "approved" | "rejected";
  isPublished: boolean;
  isEnabled: boolean;
  isHeld: boolean;
  isArchived: boolean;
  isActive: boolean;
  rejectionReason: string;
  remarks: string;
  submittedByUserId: string | null;
  impressions: number;
  clicks: number;
  uniqueReach: number;
  sortOrder: number;
  isFictionalDemo: boolean;
  updatedAt: string;
}

export function getIstNowDateAndTime(now = new Date()): {
  dateStr: string;
  timeStr: string;
} {
  // Asia/Kolkata is UTC+05:30
  const istMs = now.getTime() + 5.5 * 60 * 60 * 1000;
  const d = new Date(istMs);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mi = String(d.getUTCMinutes()).padStart(2, "0");
  return { dateStr: `${yyyy}-${mm}-${dd}`, timeStr: `${hh}:${mi}` };
}

export function computeAdLifecycleStatus(
  ad: Pick<
    AdvertisementItem,
    | "approvalStatus"
    | "isPublished"
    | "isEnabled"
    | "isHeld"
    | "isArchived"
    | "startDate"
    | "startTime"
    | "endDate"
    | "endTime"
  >,
  now = new Date()
):
  | "pending"
  | "rejected"
  | "held"
  | "expired"
  | "scheduled"
  | "live"
  | "approved" {
  if (ad.approvalStatus === "rejected") return "rejected";
  if (ad.approvalStatus === "pending") return "pending";
  if (ad.isHeld || ad.isArchived) return "held";
  if (!ad.isPublished || !ad.isEnabled) return "approved";

  const { dateStr, timeStr } = getIstNowDateAndTime(now);
  const currentStamp = `${dateStr}T${timeStr}`;
  const startStamp = `${ad.startDate || "2020-01-01"}T${ad.startTime || "00:00"}`;
  const endStamp = ad.endDate
    ? `${ad.endDate}T${ad.endTime || "23:59"}`
    : "2099-12-31T23:59";

  if (currentStamp > endStamp) return "expired";
  if (currentStamp < startStamp) return "scheduled";
  return "live";
}

export function matchesRegionTarget(
  ad: Pick<AdvertisementItem, "regionSlugs">,
  regionSlug?: string | null
): boolean {
  const targets = ad.regionSlugs || ["all"];
  if (targets.includes("all") || targets.length === 0) return true;
  if (!regionSlug || regionSlug === "all") return true;
  return targets.includes(regionSlug);
}

export function isAdAuthorizedForDisplay(
  ad: AdvertisementItem,
  regionSlug?: string | null,
  emergencyStopAds = false
): boolean {
  if (emergencyStopAds) return false;
  if (!ad.isActive) return false;
  if (computeAdLifecycleStatus(ad) !== "live") return false;
  return matchesRegionTarget(ad, regionSlug);
}

export function pickHomepageAdForSlot(
  ads: AdvertisementItem[],
  slot: AdSectionSlot,
  fallbackIndex = 0,
  regionSlug?: string | null
): AdvertisementItem | null {
  const active = ads.filter(
    (a) =>
      isAdAuthorizedForDisplay(a, regionSlug) &&
      (a.placement === "homepage" ||
        a.placement === "both" ||
        a.placement === "all")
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
    (a) => isAdAuthorizedForDisplay(a) && a.placement === targetPlacement
  );
  if (exact) return exact;

  return (
    ads.find((a) => isAdAuthorizedForDisplay(a) && a.placement === "all") ||
    ads.find((a) => isAdAuthorizedForDisplay(a)) ||
    null
  );
}

export function pickDashboardAds(
  ads: AdvertisementItem[],
  regionSlug?: string | null
): AdvertisementItem[] {
  const dashboardAds = ads.filter(
    (a) =>
      isAdAuthorizedForDisplay(a, regionSlug) &&
      (a.placement === "dashboard" ||
        a.placement === "both" ||
        a.placement === "all")
  );
  if (dashboardAds.length > 0) return dashboardAds;
  return ads.filter((a) => isAdAuthorizedForDisplay(a, regionSlug)).slice(0, 2);
}

export function detectAdFormatFromUrl(url: string): "png" | "jpeg" | "webp" | "gif" {
  const lower = url.toLowerCase();
  if (lower.endsWith(".gif")) return "gif";
  if (lower.endsWith(".webp")) return "webp";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "jpeg";
  return "png";
}
