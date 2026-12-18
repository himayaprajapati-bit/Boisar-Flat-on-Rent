"use client";

import { useEffect } from "react";
import { ArrowUpRight, Megaphone } from "lucide-react";
import { AdvertisementItem } from "@/lib/data/ad-helpers";

export function AdBannerSlot({
  ad,
  variant = "horizontal",
  compact = false,
}: {
  ad: AdvertisementItem | null;
  variant?: "horizontal" | "vertical";
  compact?: boolean;
}) {
  useEffect(() => {
    if (!ad?.id || !ad.isActive) return;
    fetch("/api/ads/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        adId: ad.id,
        placement: variant,
        regionSlug: ad.regionSlugs?.[0] || "all",
      }),
    }).catch(() => {});
  }, [ad?.id, ad?.isActive, ad?.regionSlugs, variant]);

  if (!ad || !ad.isActive) return null;

  const trackHref = `/api/ads/track?id=${encodeURIComponent(ad.id)}&placement=${encodeURIComponent(variant)}&region=${encodeURIComponent(ad.regionSlugs?.[0] || "all")}`;
  const targetAttr = ad.openInNewTab ? "_blank" : undefined;
  const relAttr = ad.openInNewTab ? "noopener noreferrer" : undefined;

  if (variant === "vertical") {
    const imgSrc = ad.verticalImageUrl || ad.imageUrl;
    return (
      <aside className="rounded-2xl overflow-hidden border border-[#DCE5F2] bg-white shadow-sm">
        <div className="px-3.5 py-2 bg-[#10243E] text-white flex items-center justify-between gap-2 text-[10px] font-semibold tracking-wider uppercase">
          <span className="inline-flex items-center gap-1.5 text-[#D6A84F]">
            <Megaphone className="w-3 h-3" />
            {ad.isFictionalDemo ? "Fictional Ad" : "Sponsored"}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200">
            {ad.mediaFormat.toUpperCase()}
          </span>
        </div>

        <a href={trackHref} target={targetAttr} rel={relAttr} className="block group">
          <div className="aspect-[420/520] bg-[#0F172A] overflow-hidden">
            <img
              src={imgSrc}
              alt={ad.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </div>
          <div className="p-4 space-y-2">
            <div className="text-[11px] font-semibold text-[#2563EB] truncate">
              {ad.sponsorName}
            </div>
            <h4 className="text-sm font-bold text-[#10243E] leading-snug line-clamp-2 group-hover:text-[#2563EB] transition-colors">
              {ad.title}
            </h4>
            {ad.subtitle && (
              <p className="text-xs text-[#5B6B82] line-clamp-2 leading-relaxed">
                {ad.subtitle}
              </p>
            )}
            <span className="inline-flex items-center gap-1 pt-1 text-xs font-bold text-[#2563EB]">
              <span>{ad.ctaText || "Explore Offer"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </a>
      </aside>
    );
  }

  return (
    <div className={compact ? "py-2" : "py-4 bg-[#F7F9FC]/70 border-y border-[#E6ECF5]"}>
      <div className={compact ? "w-full" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"}>
        <a
          href={trackHref}
          target={targetAttr}
          rel={relAttr}
          className="block rounded-2xl overflow-hidden border border-[#DCE5F2] bg-white shadow-sm hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between px-4 py-1.5 bg-[#10243E] text-[10px] font-semibold uppercase tracking-wider text-slate-200">
            <span className="inline-flex items-center gap-1.5 text-[#D6A84F]">
              <Megaphone className="w-3 h-3" />
              {ad.isFictionalDemo ? "Fictional Sponsored Advertisement" : "Sponsored Partner"} ·{" "}
              {ad.sponsorName}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-white/10 text-white">
                {ad.mediaFormat.toUpperCase()}
              </span>
              <span className="hidden sm:inline text-white/90 group-hover:text-[#FBBF24]">
                {ad.ctaText}
              </span>
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>

          <div className="w-full max-h-[175px] overflow-hidden bg-[#0F172A]">
            <img
              src={ad.imageUrl}
              alt={ad.title}
              className="w-full h-auto max-h-[175px] object-cover transition-transform duration-500 group-hover:scale-[1.01]"
            />
          </div>
        </a>
      </div>
    </div>
  );
}
