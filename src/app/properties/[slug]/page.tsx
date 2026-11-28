import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Calendar,
  Car,
  CheckCircle2,
  Compass,
  DoorOpen,
  Lock,
  MapPin,
  Maximize2,
  Phone,
  Ruler,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  loadApprovedProperties,
  loadPropertyByCodeOrSlug,
} from "@/lib/data/marketplace";
import { formatINR } from "@/lib/utils";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { PropertyEnquiryForm } from "@/components/property/PropertyEnquiryModal";
import { PropertyCard } from "@/components/property/PropertyCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { property } = await loadPropertyByCodeOrSlug(slug);
  if (!property) {
    return { title: "Property Not Found" };
  }
  return {
    title: `${property.title} (${property.propertyCode})`,
    description: `${property.categoryName} for rent in ${property.displayLocality}, ${property.cityName} at ${formatINR(
      property.monthlyRent
    )}/month. ${property.furnishing}, ${property.carpetArea} ${property.areaUnit}.`,
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ property }, { properties: allApproved }] = await Promise.all([
    loadPropertyByCodeOrSlug(slug),
    loadApprovedProperties(),
  ]);

  if (!property) {
    notFound();
  }

  const related = allApproved
    .filter((p) => p.id !== property.id && p.segment === property.segment)
    .slice(0, 3);

  return (
    <div className="bg-[#F7F9FC] pb-16">
      {/* Top Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E6ECF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/properties"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Properties</span>
          </Link>
          <div className="flex items-center gap-2 text-xs text-[#5B6B82]">
            {property.isFictionalDemo ? (
              <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-semibold">
                Fictional Demo Listing
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#16A36A] font-semibold">
                Admin-Approved Listing
              </span>
            )}
            <span className="font-mono font-semibold text-[#10243E]">
              {property.propertyCode}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Left Content */}
          <div className="lg:col-span-8 space-y-6">
            <PropertyGallery
              images={property.images}
              title={property.title}
              propertyCode={property.propertyCode}
            />

            {/* Overview Card */}
            <div className="card-surface p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#2563EB] text-xs font-semibold">
                      {property.categoryName}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-[#16A36A] text-xs font-semibold">
                      {property.availabilityStatus}
                    </span>
                    {property.isBrokerageFreeOffer && property.offerBadgeText && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D6A84F] text-[#10243E] text-xs font-semibold">
                        <Sparkles className="w-3 h-3" />
                        {property.offerBadgeText}
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#10243E]">
                    {property.title}
                  </h1>
                  <p className="text-sm text-[#5B6B82] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <span>
                      {property.displayLocality}, {property.cityName}, {property.stateName} ·{" "}
                      {property.landmark}
                    </span>
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#10243E]">
                    {formatINR(property.monthlyRent)}
                    <span className="text-sm font-medium text-[#5B6B82]"> /month</span>
                  </div>
                  <div className="text-xs text-[#5B6B82] mt-1">
                    Deposit: {formatINR(property.securityDeposit)} · Maint:{" "}
                    {formatINR(property.maintenanceAmount)}/mo
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#EDF2F7]">
                <h2 className="text-base font-bold text-[#10243E] mb-2">
                  Property Description
                </h2>
                <p className="text-sm text-[#5B6B82] leading-relaxed">
                  {property.description}
                </p>
              </div>
            </div>

            {/* Configuration & Specifications */}
            <div className="card-surface p-6 sm:p-7 space-y-5">
              <h2 className="text-lg font-bold text-[#10243E]">
                Configuration, Dimensions &amp; Lease Terms
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                  <div className="text-xs text-[#5B6B82] flex items-center gap-1.5">
                    <BedDouble className="w-3.5 h-3.5 text-[#2563EB]" />
                    Bedrooms / Hall
                  </div>
                  <div className="text-sm font-bold text-[#10243E] mt-1">
                    {property.bedrooms} Bed · {property.hall} Hall
                    {property.drawingRoom > 0 ? ` · ${property.drawingRoom} Drawing` : ""}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                  <div className="text-xs text-[#5B6B82] flex items-center gap-1.5">
                    <Bath className="w-3.5 h-3.5 text-[#2563EB]" />
                    Bathrooms &amp; Balcony
                  </div>
                  <div className="text-sm font-bold text-[#10243E] mt-1">
                    {property.bathrooms} Bath · {property.balcony} Balcony
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                  <div className="text-xs text-[#5B6B82] flex items-center gap-1.5">
                    <DoorOpen className="w-3.5 h-3.5 text-[#2563EB]" />
                    Furnishing
                  </div>
                  <div className="text-sm font-bold text-[#10243E] mt-1">
                    {property.furnishing}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                  <div className="text-xs text-[#5B6B82] flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-[#2563EB]" />
                    Carpet / Built-up Area
                  </div>
                  <div className="text-sm font-bold text-[#10243E] mt-1">
                    {property.carpetArea} / {property.builtUpArea} {property.areaUnit}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                  <div className="text-xs text-[#5B6B82] flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5 text-[#2563EB]" />
                    Kitchen Dimensions
                  </div>
                  <div className="text-sm font-bold text-[#10243E] mt-1">
                    {property.kitchenDimensions.lengthFt > 0 &&
                    property.kitchenDimensions.widthFt > 0
                      ? `${property.kitchenDimensions.lengthFt} ft × ${property.kitchenDimensions.widthFt} ft`
                      : "Standard"}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                  <div className="text-xs text-[#5B6B82] flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#2563EB]" />
                    Facing Direction
                  </div>
                  <div className="text-sm font-bold text-[#10243E] mt-1">
                    {property.facing}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                  <div className="text-xs text-[#5B6B82] flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-[#2563EB]" />
                    Parking
                  </div>
                  <div className="text-sm font-bold text-[#10243E] mt-1">
                    {property.coveredParking} Covered · {property.openParking} Open
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                  <div className="text-xs text-[#5B6B82] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
                    Agreement Duration
                  </div>
                  <div className="text-sm font-bold text-[#10243E] mt-1">
                    {property.agreementDuration}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                  <div className="text-xs text-[#5B6B82] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#16A36A]" />
                    Available From
                  </div>
                  <div className="text-sm font-bold text-[#10243E] mt-1">
                    {property.availableFrom}
                  </div>
                </div>
              </div>
            </div>

            {/* Amenities */}
            <div className="card-surface p-6 sm:p-7 space-y-4">
              <h2 className="text-lg font-bold text-[#10243E]">
                Included Amenities &amp; Building Facilities
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {property.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2 p-3 rounded-xl bg-[#F7F9FC] text-sm font-medium text-[#10243E]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Privacy Assurance Notice */}
            <div className="rounded-2xl bg-[#10243E] text-white p-6 flex items-start gap-4">
              <Lock className="w-6 h-6 text-[#D6A84F] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white">
                  Privacy-Protected Listing &amp; Guided Visit Policy
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Exact unit/flat numbers, owner identity documents, and unmasked
                  personal phone numbers are never shown publicly. Verified contact
                  details and transparent written terms are shared only with
                  authorized parties during scheduled visits and deal stages.
                </p>
              </div>
            </div>
          </div>

          {/* Right Sticky Sidebar: Contact & Enquiry */}
          <div className="lg:col-span-4 space-y-6">
            <div className="card-surface p-6 space-y-5 lg:sticky lg:top-24">
              <div className="space-y-2 pb-4 border-b border-[#EDF2F7]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                    Guided Operations Desk
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A36A]">
                    <ShieldCheck className="w-4 h-4" />
                    Verified
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#10243E]">
                  Interested in This Property?
                </h2>
                <div className="flex items-center gap-2 bg-[#F7F9FC] px-3.5 py-2.5 rounded-xl border border-[#E6ECF5] text-sm">
                  <Phone className="w-4 h-4 text-[#2563EB]" />
                  <span className="text-[#5B6B82]">Masked Contact:</span>
                  <strong className="font-mono text-[#10243E]">
                    {property.maskedContactPhone}
                  </strong>
                </div>
              </div>

              <PropertyEnquiryForm
                propertyCode={property.propertyCode}
                propertyTitle={property.title}
              />
            </div>
          </div>
        </div>

        {/* Related Approved Properties */}
        {related.length > 0 && (
          <div className="mt-16 space-y-6">
            <h2 className="text-2xl font-bold text-[#10243E]">
              More Verified {property.segment === "residential" ? "Homes" : "Commercial Spaces"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
