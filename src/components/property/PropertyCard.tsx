"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  MapPin,
  Maximize2,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PublicProperty } from "@/types/marketplace";
import { formatINR } from "@/lib/utils";

interface PropertyCardProps {
  property: PublicProperty;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const isCommercial = property.segment === "commercial";

  return (
    <article className="card-surface card-surface-hover overflow-hidden flex flex-col h-full group">
      {/* Image Header */}
      <Link
        href={`/properties/${property.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 block"
      >
        <img
          src={property.images[0]}
          alt={property.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10243E]/65 via-transparent to-transparent" />

        {/* Subtle Watermark */}
        <span className="pointer-events-none select-none absolute bottom-3 right-3 text-[10px] font-semibold tracking-wider uppercase text-white/80 bg-[#10243E]/55 backdrop-blur-sm px-2 py-0.5 rounded">
          {property.isFictionalDemo
            ? "Flat on Rent · Demo"
            : "Flat on Rent · Verified"}
        </span>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/95 text-[#10243E] shadow-sm">
              {isCommercial ? (
                <Building2 className="w-3 h-3 text-[#2563EB]" />
              ) : null}
              {property.categoryName}
            </span>
            {property.isBrokerageFreeOffer && property.offerBadgeText && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#D6A84F] text-[#10243E] shadow-sm">
                <Sparkles className="w-3 h-3" />
                {property.offerBadgeText}
              </span>
            )}
          </div>
          <span className="px-2 py-1 rounded-lg text-[11px] font-mono font-semibold bg-[#10243E]/85 text-white whitespace-nowrap shrink-0">
            {property.propertyCode}
          </span>
        </div>

        {/* Bottom Overlay: Availability */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#16A36A] text-white">
            <CheckCircle2 className="w-3 h-3" />
            {property.availabilityStatus}
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5B6B82]">
            <span className="inline-flex items-center gap-1 font-medium text-[#2563EB]">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              {property.displayLocality}, {property.cityName}
            </span>
            <span className="capitalize font-medium">{property.segment}</span>
          </div>

          <Link href={`/properties/${property.slug}`} className="block">
            <h3 className="text-base sm:text-lg font-bold text-[#10243E] leading-snug line-clamp-2 group-hover:text-[#2563EB] transition-colors">
              {property.title}
            </h3>
          </Link>

          <p className="text-xs text-[#5B6B82] line-clamp-1">{property.landmark}</p>

          {/* Specs Grid */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EDF2F7] text-xs text-[#10243E]">
            {!isCommercial ? (
              <div className="flex items-center gap-1.5">
                <BedDouble className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span className="truncate">
                  {property.bedrooms > 0 ? `${property.bedrooms} Bed` : "1 RK"}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span className="truncate">{property.facing}</span>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <Bath className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span className="truncate">{property.bathrooms} Bath</span>
            </div>

            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span className="truncate">
                {property.carpetArea} {property.areaUnit}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Price & Masked Contact */}
        <div className="pt-3 border-t border-[#EDF2F7] space-y-3">
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-xl font-bold text-[#10243E]">
                {formatINR(property.monthlyRent)}
                <span className="text-xs font-medium text-[#5B6B82]"> /month</span>
              </div>
              <div className="text-[11px] text-[#5B6B82]">
                Deposit: {formatINR(property.securityDeposit)} · {property.furnishing}
              </div>
            </div>

            <Link
              href={`/properties/${property.slug}`}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors shrink-0"
            >
              <span>View Details</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#5B6B82] bg-[#F7F9FC] px-3 py-1.5 rounded-lg">
            <span className="inline-flex items-center gap-1">
              <Phone className="w-3 h-3 text-[#2563EB]" />
              Contact: <strong className="text-[#10243E]">{property.maskedContactPhone}</strong>
            </span>
            <span className="inline-flex items-center gap-1 text-[#16A36A] font-medium">
              <ShieldCheck className="w-3 h-3" />
              Verified
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
