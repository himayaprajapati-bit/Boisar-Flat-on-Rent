"use client";

import { AdvertisementItem, DashboardAdOrientation } from "@/lib/data/ad-helpers";
import { AdBannerSlot } from "@/components/ads/AdBannerSlot";

export function DashboardWorkspaceFrame({
  ads,
  orientation,
  children,
}: {
  ads: AdvertisementItem[];
  orientation: DashboardAdOrientation;
  children: React.ReactNode;
}) {
  const activeAds = ads.filter((a) => a.isActive);
  const primaryAd = activeAds[0] || null;
  const secondaryAd = activeAds[1] || null;

  if (orientation === "vertical" && primaryAd) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-9 space-y-6 min-w-0">{children}</div>
        <div className="lg:col-span-3 space-y-4 lg:sticky lg:top-24">
          <AdBannerSlot ad={primaryAd} variant="vertical" />
          {secondaryAd && <AdBannerSlot ad={secondaryAd} variant="vertical" />}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {primaryAd && <AdBannerSlot ad={primaryAd} variant="horizontal" compact />}
      {children}
    </div>
  );
}
