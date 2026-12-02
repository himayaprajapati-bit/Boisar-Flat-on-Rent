import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  filterCitiesByState,
  filterLocalitiesByCity,
  filterStates,
  loadPlatformTaxonomies,
} from "@/lib/data/taxonomies";
import { loadApprovedProperties } from "@/lib/data/marketplace";
import { getLocationImage } from "@/lib/data/media-maps";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Locations & Service Areas",
  description:
    "Browse Flat on Rent rental service areas across Haryana (Faridabad), Maharashtra (Mumbai & Palghar District), Goa (North & South Goa), and Gujarat (Surat).",
};

export default async function LocationsPage() {
  const [taxonomies, propData] = await Promise.all([
    loadPlatformTaxonomies(),
    loadApprovedProperties(),
  ]);

  const states = filterStates(taxonomies.locations);
  const approved = propData.properties;

  return (
    <div>
      <PageHeader
        eyebrow="Hierarchical Coverage"
        title="Locations &amp; Service Areas"
        subtitle="Explore our database-driven State → City/District → Locality rental hierarchy across India."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Locations" }]}
      />

      <section className="py-12 space-y-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {states.map((state) => {
            const cities = filterCitiesByState(taxonomies.locations, state.slug);
            return (
              <div key={state.id} className="space-y-5">
                <div className="border-b border-[#E6ECF5] pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                    State
                  </span>
                  <h2 className="text-2xl font-bold text-[#10243E]">{state.name}</h2>
                  {state.tagline && (
                    <p className="text-sm text-[#5B6B82] mt-1">{state.tagline}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {cities.map((city) => {
                    const localities = filterLocalitiesByCity(
                      taxonomies.locations,
                      city.slug
                    );
                    const count = approved.filter(
                      (p) => p.citySlug === city.slug
                    ).length;
                    return (
                      <div key={city.id} className="card-surface overflow-hidden flex flex-col">
                        <div className="relative h-44 bg-slate-100">
                          <img
                            src={getLocationImage(city.slug)}
                            alt={`${city.name} corridor`}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#10243E]/70 via-transparent to-transparent" />
                          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-[#2563EB] text-xs font-semibold">
                            {count} {count === 1 ? "Listing" : "Listings"}
                          </span>
                          <div className="absolute bottom-3 left-5 flex items-center gap-2 text-white">
                            <MapPin className="w-4 h-4 text-[#FBBF24]" />
                            <h3 className="text-xl font-bold drop-shadow">
                              {city.name}
                            </h3>
                          </div>
                        </div>

                        <div className="p-6 space-y-4">
                          {city.tagline && (
                            <p className="text-xs sm:text-sm text-[#5B6B82]">
                              {city.tagline}
                            </p>
                          )}

                        <div className="flex flex-wrap gap-2">
                          {localities.map((loc) => (
                            <Link
                              key={loc.id}
                              href={`/properties?state=${state.slug}&city=${city.slug}&locality=${loc.slug}`}
                              className="px-3 py-1.5 rounded-lg bg-[#F7F9FC] hover:bg-blue-50 text-xs font-medium text-[#10243E] hover:text-[#2563EB] border border-[#E6ECF5] transition-colors"
                            >
                              {loc.name}
                            </Link>
                          ))}
                        </div>

                          <div className="pt-2 border-t border-[#EDF2F7] flex justify-end">
                            <Link
                              href={`/locations/${city.slug}`}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                            >
                              <span>View {city.name} Landing Page</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
