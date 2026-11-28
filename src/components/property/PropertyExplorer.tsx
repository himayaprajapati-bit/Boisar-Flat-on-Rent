"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  PropertyFilterParams,
  PropertySegment,
  PublicProperty,
} from "@/types/marketplace";
import { filterPropertiesList } from "@/lib/data/filters";
import {
  TaxonomyCategory,
  TaxonomyLocation,
  filterCategoriesBySegment,
  filterCitiesByState,
  filterLocalitiesByCity,
  filterStates,
} from "@/lib/data/taxonomy-helpers";
import { PropertyCard } from "./PropertyCard";

interface PropertyExplorerProps {
  initialProperties: PublicProperty[];
  locations: TaxonomyLocation[];
  categories: TaxonomyCategory[];
  fromDatabase?: boolean;
  defaultSegment?: PropertySegment | "all";
  defaultBrokerageFreeOnly?: boolean;
  initialFilters?: Partial<PropertyFilterParams>;
  hideSegmentToggle?: boolean;
}

const PAGE_SIZE = 6;

export function PropertyExplorer({
  initialProperties,
  locations,
  categories: allCategories,
  fromDatabase = true,
  defaultSegment = "all",
  defaultBrokerageFreeOnly = false,
  initialFilters = {},
  hideSegmentToggle = false,
}: PropertyExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [stateSlug, setStateSlug] = useState(initialFilters.state ?? "");
  const [citySlug, setCitySlug] = useState(initialFilters.city ?? "");
  const [localitySlug, setLocalitySlug] = useState(initialFilters.locality ?? "");
  const [segment, setSegment] = useState<PropertySegment | "all">(
    initialFilters.segment ?? defaultSegment
  );
  const [categorySlug, setCategorySlug] = useState(initialFilters.category ?? "");
  const [furnishing, setFurnishing] = useState(initialFilters.furnishing ?? "all");
  const [minRent, setMinRent] = useState(
    initialFilters.minRent ? String(initialFilters.minRent) : ""
  );
  const [maxRent, setMaxRent] = useState(
    initialFilters.maxRent ? String(initialFilters.maxRent) : ""
  );
  const [brokerageFreeOnly, setBrokerageFreeOnly] = useState(
    initialFilters.brokerageFreeOnly ?? defaultBrokerageFreeOnly
  );
  const [searchText, setSearchText] = useState(initialFilters.search ?? "");
  const [sort, setSort] = useState<PropertyFilterParams["sort"]>(
    initialFilters.sort ?? "featured"
  );
  const [page, setPage] = useState(1);

  const states = useMemo(() => filterStates(locations), [locations]);
  const cities = useMemo(
    () => filterCitiesByState(locations, stateSlug || undefined),
    [locations, stateSlug]
  );
  const localities = useMemo(
    () => filterLocalitiesByCity(locations, citySlug || undefined),
    [locations, citySlug]
  );
  const categories = useMemo(
    () => filterCategoriesBySegment(allCategories, segment),
    [allCategories, segment]
  );

  const filtered = useMemo(() => {
    return filterPropertiesList(initialProperties, {
      state: stateSlug || undefined,
      city: citySlug || undefined,
      locality: localitySlug || undefined,
      segment,
      category: categorySlug || undefined,
      minRent: minRent ? Number(minRent) : undefined,
      maxRent: maxRent ? Number(maxRent) : undefined,
      furnishing,
      brokerageFreeOnly,
      search: searchText,
      sort,
    });
  }, [
    initialProperties,
    stateSlug,
    citySlug,
    localitySlug,
    segment,
    categorySlug,
    minRent,
    maxRent,
    furnishing,
    brokerageFreeOnly,
    searchText,
    sort,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function resetAll() {
    setStateSlug("");
    setCitySlug("");
    setLocalitySlug("");
    setSegment(defaultSegment);
    setCategorySlug("");
    setFurnishing("all");
    setMinRent("");
    setMaxRent("");
    setBrokerageFreeOnly(defaultBrokerageFreeOnly);
    setSearchText("");
    setSort("featured");
    setPage(1);
    router.replace(pathname, { scroll: false });
  }

  return (
    <div className="space-y-8">
      {/* Filter Panel */}
      <div className="card-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EDF2F7]">
          <div className="flex items-center gap-2 text-sm font-bold text-[#10243E]">
            <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
            <span>Filter Verified Rental Properties</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!hideSegmentToggle && (
              <div className="inline-flex rounded-xl bg-[#F7F9FC] p-1 border border-[#E6ECF5]">
                {(["all", "residential", "commercial"] as const).map((seg) => (
                  <button
                    key={seg}
                    type="button"
                    onClick={() => {
                      setSegment(seg);
                      setCategorySlug("");
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                      segment === seg
                        ? "bg-[#2563EB] text-white shadow-sm"
                        : "text-[#5B6B82] hover:text-[#10243E]"
                    }`}
                  >
                    {seg === "all" ? "All Types" : seg}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6B82] hover:text-[#2563EB] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Keyword Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#5B6B82] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setPage(1);
              }}
              placeholder="Search code, locality, title..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
            />
          </div>

          {/* State */}
          <select
            aria-label="Filter by state"
            value={stateSlug}
            onChange={(e) => {
              setStateSlug(e.target.value);
              setCitySlug("");
              setLocalitySlug("");
              setPage(1);
            }}
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          >
            <option value="">All States</option>
            {states.map((s) => (
              <option key={s.id} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>

          {/* City */}
          <select
            aria-label="Filter by city or district"
            value={citySlug}
            onChange={(e) => {
              setCitySlug(e.target.value);
              setLocalitySlug("");
              setPage(1);
            }}
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          >
            <option value="">All Cities / Districts</option>
            {cities.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Locality */}
          <select
            aria-label="Filter by locality"
            value={localitySlug}
            onChange={(e) => {
              setLocalitySlug(e.target.value);
              setPage(1);
            }}
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          >
            <option value="">All Localities</option>
            {localities.map((l) => (
              <option key={l.id} value={l.slug}>
                {l.name}
              </option>
            ))}
          </select>

          {/* Category */}
          <select
            aria-label="Filter by category"
            value={categorySlug}
            onChange={(e) => {
              setCategorySlug(e.target.value);
              setPage(1);
            }}
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Furnishing */}
          <select
            aria-label="Filter by furnishing"
            value={furnishing}
            onChange={(e) => {
              setFurnishing(e.target.value);
              setPage(1);
            }}
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          >
            <option value="all">Any Furnishing</option>
            <option value="Unfurnished">Unfurnished</option>
            <option value="Semi-furnished">Semi-furnished</option>
            <option value="Fully furnished">Fully furnished</option>
          </select>

          {/* Budget Min / Max */}
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              step={500}
              value={minRent}
              onChange={(e) => {
                setMinRent(e.target.value);
                setPage(1);
              }}
              placeholder="Min ₹"
              aria-label="Minimum monthly rent"
              className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
            />
            <input
              type="number"
              min={0}
              step={500}
              value={maxRent}
              onChange={(e) => {
                setMaxRent(e.target.value);
                setPage(1);
              }}
              placeholder="Max ₹"
              aria-label="Maximum monthly rent"
              className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
            />
          </div>

          {/* Sort */}
          <select
            aria-label="Sort properties"
            value={sort}
            onChange={(e) =>
              setSort(e.target.value as PropertyFilterParams["sort"])
            }
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm focus:border-[#2563EB] focus:bg-white outline-none"
          >
            <option value="featured">Sort: Featured First</option>
            <option value="newest">Sort: Recently Added</option>
            <option value="rent_asc">Rent: Low to High</option>
            <option value="rent_desc">Rent: High to Low</option>
          </select>
        </div>

        {/* Toggle & Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#10243E] cursor-pointer">
            <input
              type="checkbox"
              checked={brokerageFreeOnly}
              onChange={(e) => {
                setBrokerageFreeOnly(e.target.checked);
                setPage(1);
              }}
              className="w-4 h-4 rounded accent-[#2563EB]"
            />
            <Sparkles className="w-3.5 h-3.5 text-[#D6A84F]" />
            <span>Show Zero-Brokerage Promotional Offers Only</span>
          </label>

          <p className="text-xs sm:text-sm text-[#5B6B82]">
            Showing <strong className="text-[#10243E]">{filtered.length}</strong>{" "}
            {fromDatabase ? "verified" : "sample fallback"}{" "}
            {filtered.length === 1 ? "property" : "properties"}
          </p>
        </div>
      </div>

      {/* Results Grid or Honest Empty State */}
      {paginated.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginated.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="card-surface p-10 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto">
            <Filter className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-[#10243E]">
            No Verified Listings Match Your Current Filters
          </h3>
          <p className="text-sm text-[#5B6B82] leading-relaxed">
            Flat on Rent only displays genuine, approved rental listings — we never
            fabricate matches. Adjust your locality or budget filters, or register
            your rental requirement to join the priority waitlist.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={resetAll}
              className="px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              Clear All Filters
            </button>
            <Link
              href="/signup?role=tenant"
              className="px-4 py-2.5 rounded-xl border border-[#DCE5F2] text-[#10243E] text-sm font-semibold hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
            >
              Join Tenant Waitlist
            </Link>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#DCE5F2] bg-white text-xs font-semibold text-[#10243E] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          <span className="text-xs font-medium text-[#5B6B82] px-3">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#DCE5F2] bg-white text-xs font-semibold text-[#10243E] disabled:opacity-40 cursor-pointer"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
