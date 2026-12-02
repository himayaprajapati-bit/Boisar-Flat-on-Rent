"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronLeft, Megaphone, Send } from "lucide-react";
import { AdvertisementItem } from "@/lib/data/ad-helpers";

const TAG_DOT_COLORS = [
  "bg-sky-500",
  "bg-emerald-500",
  "bg-amber-400",
  "bg-rose-500",
];

export function AuthSplitShell({
  mode,
  posterAd,
  children,
}: {
  mode: "login" | "signup";
  posterAd: AdvertisementItem | null;
  children: React.ReactNode;
}) {
  const posterImage =
    posterAd?.imageUrl ||
    (mode === "login"
      ? "/images/ads/poster-login-dreamhome.jpg"
      : "/images/ads/poster-signup-keys.jpg");
  const titleWords = (
    posterAd?.title ||
    (mode === "login" ? "Every Home Has a Story" : "Your Next Rental Starts Here")
  ).split(" ");
  const lastWord = titleWords.pop() || "";
  const leadingWords = titleWords.join(" ");

  const tags =
    posterAd?.tags && posterAd.tags.length > 0
      ? posterAd.tags
      : ["Verified Homes", "Boisar & NCR", "Zero-Stress"];

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8 bg-[#EDF2F7]">
      <div className="max-w-5xl w-full rounded-[28px] bg-white shadow-[0_24px_64px_rgba(16,36,62,0.12)] border border-[#E2E8F0] p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT: Super Admin Controlled Advertising Poster */}
        <div className="lg:col-span-6 relative rounded-[22px] overflow-hidden min-h-[360px] lg:min-h-[600px] bg-[#10243E] flex flex-col justify-between group">
          <img
            src={posterImage}
            alt={posterAd?.title || "Featured Real Estate Advertisement"}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#091526]/90 via-[#091526]/30 to-[#091526]/30" />

          {/* Top Sponsor Badge */}
          <div className="relative z-10 p-5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-[10px] font-semibold uppercase tracking-wider text-[#FDE68A]">
              <Megaphone className="w-3 h-3" />
              {posterAd?.isFictionalDemo !== false
                ? "Fictional Sponsored Poster"
                : "Sponsored Poster"}{" "}
              · {posterAd?.sponsorName || "Flat on Rent Partner"}
            </span>
            {posterAd && (
              <span className="px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm text-[10px] font-bold text-white uppercase">
                {posterAd.mediaFormat}
              </span>
            )}
          </div>

          {/* Bottom Editorial Poster Overlay */}
          <div className="relative z-10 p-6 sm:p-8 space-y-4 text-white">
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-[1.12] tracking-tight drop-shadow">
              {leadingWords}{" "}
              <span
                className={`inline-block px-2.5 py-0.5 rounded-lg text-white ${
                  mode === "login" ? "bg-[#D97706]/85" : "bg-[#16A36A]/85"
                }`}
              >
                {lastWord}
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-md">
              {posterAd?.subtitle ||
                "Explore verified apartments, 1 RK homes, chawls, builder floors, and commercial spaces across India."}
            </p>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/95">
                  <span className="w-5 h-5 rounded-full bg-[#E14B32] flex items-center justify-center">
                    <Send className="w-2.5 h-2.5 text-white" />
                  </span>
                  <span>Featured Destinations</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {tags.slice(0, 3).map((tag, i) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/95 bg-black/35 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/15"
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          TAG_DOT_COLORS[i % TAG_DOT_COLORS.length]
                        }`}
                      />
                      #{tag.replace(/^#/, "")}
                    </span>
                  ))}
                </div>
              </div>

              {posterAd?.targetUrl && (
                <Link
                  href={posterAd.targetUrl}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-[#10243E] text-xs font-bold shadow transition-colors"
                >
                  <span>{posterAd.ctaText || "Explore"}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Clean Interactive Account Form Card */}
        <div className="lg:col-span-6 px-4 py-5 sm:px-8 sm:py-6 flex flex-col justify-between gap-5">
          {/* Top Navigation Bar matching Reference UI */}
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              aria-label="Back to homepage"
              className="w-9 h-9 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#10243E] flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </Link>

            <div className="inline-flex p-1 rounded-full bg-[#F1F5F9] border border-[#E2E8F0]">
              <Link
                href="/signup"
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  mode === "signup"
                    ? "bg-[#E14B32] text-white shadow-sm"
                    : "text-[#64748B] hover:text-[#10243E]"
                }`}
              >
                Register
              </Link>
              <Link
                href="/login"
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  mode === "login"
                    ? "bg-[#E14B32] text-white shadow-sm"
                    : "text-[#64748B] hover:text-[#10243E]"
                }`}
              >
                Login
              </Link>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center">{children}</div>
        </div>
      </div>
    </div>
  );
}
