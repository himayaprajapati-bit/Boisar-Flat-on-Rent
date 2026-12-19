"use client";

import { Building2, ShieldCheck } from "lucide-react";
import { BuilderLogoItem } from "@/lib/data/builder-logos";

export function BuilderLogosStrip({ logos }: { logos: BuilderLogoItem[] }) {
  if (!logos || logos.length === 0) return null;

  // Duplicate list seamlessly for smooth continuous horizontal marquee scrolling
  const track = [...logos, ...logos];

  return (
    <section
      aria-label="Featured Real Estate Builder & Developer Partners"
      className="py-6 bg-white border-b border-[#E6ECF5] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-[#10243E] text-[#D6A84F] flex items-center justify-center">
            <Building2 className="w-4 h-4" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
              Trusted Builder &amp; Developer Network ({logos.length} Brands)
            </p>
            <h2 className="text-sm sm:text-base font-bold text-[#10243E]">
              Featured Residential &amp; Township Brand Builders Across Our Corridors
            </h2>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F9FC] border border-[#E6ECF5] text-[11px] font-semibold text-[#5B6B82]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#16A36A]" />
          Super Admin Managed Partner Strip
        </span>
      </div>

      <div className="relative w-full overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent z-10" />

        <div className="animate-builder-marquee gap-5 px-4 py-1">
          {track.map((logo, idx) => (
            <div
              key={`${logo.id}-${idx}`}
              className="w-52 shrink-0 rounded-2xl bg-white border border-[#E6ECF5] hover:border-[#2563EB]/40 shadow-sm hover:shadow-md transition-all p-3 flex items-center gap-3"
            >
              <div className="w-16 h-12 rounded-xl bg-white border border-slate-100 flex items-center justify-center p-1 overflow-hidden shrink-0">
                <img
                  src={logo.imageUrl}
                  alt={logo.name}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#10243E] truncate">
                  {logo.name}
                </div>
                <div className="text-[10px] text-[#5B6B82] truncate">
                  {logo.region || logo.tagline}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
