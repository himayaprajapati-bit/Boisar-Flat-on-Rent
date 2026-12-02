"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Home, MapPin } from "lucide-react";
import {
  TaxonomyCategory,
  TaxonomyLocation,
  filterCategoriesBySegment,
  filterCitiesByState,
  filterLocalitiesByCity,
  filterStates,
} from "@/lib/data/taxonomy-helpers";
import { getCategoryImage, getLocationImage } from "@/lib/data/media-maps";
import { PropertySegment } from "@/types/marketplace";

export function LocationSelectorSection({
  locations,
}: {
  locations: TaxonomyLocation[];
}) {
  const states = useMemo(() => filterStates(locations), [locations]);
  const defaultState =
    states.find((s) => s.slug === "maharashtra")?.slug || states[0]?.slug || "";
  const [selectedState, setSelectedState] = useState(defaultState);
  const cities = useMemo(
    () => filterCitiesByState(locations, selectedState),
    [locations, selectedState]
  );

  return (
    <section className="py-12 bg-white border-b border-[#E6ECF5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Location Selector
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#10243E] mt-1">
              Explore Rental Markets by State, District &amp; Locality
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {states.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedState(st.slug)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  selectedState === st.slug
                    ? "bg-[#10243E] text-white"
                    : "bg-[#F7F9FC] text-[#5B6B82] hover:text-[#10243E] border border-[#E6ECF5]"
                }`}
              >
                {st.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cities.map((city) => {
            const localities = filterLocalitiesByCity(locations, city.slug);
            return (
              <div
                key={city.id}
                className="card-surface overflow-hidden flex flex-col sm:flex-row"
              >
                <div className="sm:w-44 h-40 sm:h-auto shrink-0 relative bg-slate-100">
                  <img
                    src={getLocationImage(city.slug)}
                    alt={`${city.name} rental corridor`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#10243E]/60 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/90 text-[#10243E] text-[10px] font-bold">
                    {localities.length} Localities
                  </span>
                </div>

                <div className="p-5 flex-1 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#2563EB]" />
                        <h3 className="text-lg font-bold text-[#10243E]">
                          {city.name}
                        </h3>
                      </div>
                      {city.tagline && (
                        <p className="text-xs text-[#5B6B82] mt-1">{city.tagline}</p>
                      )}
                    </div>
                    <Link
                      href={`/locations/${city.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline shrink-0"
                    >
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {localities.map((loc) => (
                      <Link
                        key={loc.id}
                        href={`/properties?state=${selectedState}&city=${city.slug}&locality=${loc.slug}`}
                        className="px-2.5 py-1 rounded-lg bg-[#F7F9FC] hover:bg-blue-50 text-xs font-medium text-[#10243E] hover:text-[#2563EB] border border-[#E6ECF5] transition-colors"
                      >
                        {loc.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function CategorySelectorSection({
  categories: allCategories,
}: {
  categories: TaxonomyCategory[];
}) {
  const [segment, setSegment] = useState<PropertySegment>("residential");
  const residentialCount = useMemo(
    () => filterCategoriesBySegment(allCategories, "residential").length,
    [allCategories]
  );
  const commercialCount = useMemo(
    () => filterCategoriesBySegment(allCategories, "commercial").length,
    [allCategories]
  );
  const categories = useMemo(
    () => filterCategoriesBySegment(allCategories, segment),
    [allCategories, segment]
  );

  return (
    <section className="py-14 bg-[#F7F9FC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Property Sector
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#10243E] mt-1">
              Find the Right Configuration for Home or Business
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-white border border-[#E6ECF5] self-start">
            <button
              type="button"
              onClick={() => setSegment("residential")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                segment === "residential"
                  ? "bg-[#2563EB] text-white"
                  : "text-[#5B6B82] hover:text-[#10243E]"
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Residential ({residentialCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setSegment("commercial")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                segment === "commercial"
                  ? "bg-[#2563EB] text-white"
                  : "text-[#5B6B82] hover:text-[#10243E]"
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Commercial ({commercialCount})</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="card-surface card-surface-hover overflow-hidden flex flex-col justify-between group"
            >
              <div className="relative h-36 bg-slate-100 overflow-hidden">
                <img
                  src={getCategoryImage(cat.slug, cat.segment)}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10243E]/70 via-[#10243E]/15 to-transparent" />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/90 text-[#10243E] text-[10px] font-bold uppercase tracking-wider">
                  {cat.segment}
                </span>
                <span className="absolute bottom-2.5 left-3 right-3 text-sm font-bold text-white drop-shadow">
                  {cat.name}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                {cat.description && (
                  <p className="text-xs text-[#5B6B82] leading-relaxed line-clamp-2">
                    {cat.description}
                  </p>
                )}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
                    Browse {cat.name}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#5B6B82] group-hover:text-[#2563EB] group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
