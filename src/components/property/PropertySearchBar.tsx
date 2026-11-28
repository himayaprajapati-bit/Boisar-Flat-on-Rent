"use client";

import { useState, useMemo, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Building2, IndianRupee } from "lucide-react";
import {
  TaxonomyCategory,
  TaxonomyLocation,
  filterCategoriesBySegment,
  filterCitiesByState,
  filterLocalitiesByCity,
  filterStates,
} from "@/lib/data/taxonomy-helpers";

const RENT_MIN_OPTIONS = [
  { label: "No Min", value: "" },
  { label: "₹5,000", value: "5000" },
  { label: "₹10,000", value: "10000" },
  { label: "₹15,000", value: "15000" },
  { label: "₹25,000", value: "25000" },
  { label: "₹50,000", value: "50000" },
];

const RENT_MAX_OPTIONS = [
  { label: "No Max", value: "" },
  { label: "₹10,000", value: "10000" },
  { label: "₹15,000", value: "15000" },
  { label: "₹25,000", value: "25000" },
  { label: "₹50,000", value: "50000" },
  { label: "₹1,00,000", value: "100000" },
  { label: "₹2,00,000+", value: "200000" },
];

export function PropertySearchBar({
  locations,
  categories,
  initialState = "",
  initialCity = "",
  initialLocality = "",
  initialCategory = "",
  initialMinRent = "",
  initialMaxRent = "",
}: {
  locations: TaxonomyLocation[];
  categories: TaxonomyCategory[];
  initialState?: string;
  initialCity?: string;
  initialLocality?: string;
  initialCategory?: string;
  initialMinRent?: string;
  initialMaxRent?: string;
}) {
  const router = useRouter();
  const [stateSlug, setStateSlug] = useState(initialState);
  const [citySlug, setCitySlug] = useState(initialCity);
  const [localitySlug, setLocalitySlug] = useState(initialLocality);
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [minRent, setMinRent] = useState(initialMinRent);
  const [maxRent, setMaxRent] = useState(initialMaxRent);

  const states = useMemo(() => filterStates(locations), [locations]);
  const cities = useMemo(
    () => filterCitiesByState(locations, stateSlug || undefined),
    [locations, stateSlug]
  );
  const localities = useMemo(
    () => filterLocalitiesByCity(locations, citySlug || undefined),
    [locations, citySlug]
  );
  const residentialCategories = useMemo(
    () => filterCategoriesBySegment(categories, "residential"),
    [categories]
  );
  const commercialCategories = useMemo(
    () => filterCategoriesBySegment(categories, "commercial"),
    [categories]
  );

  function handleStateChange(nextState: string) {
    setStateSlug(nextState);
    setCitySlug("");
    setLocalitySlug("");
  }

  function handleCityChange(nextCity: string) {
    setCitySlug(nextCity);
    setLocalitySlug("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (stateSlug) params.set("state", stateSlug);
    if (citySlug) params.set("city", citySlug);
    if (localitySlug) params.set("locality", localitySlug);
    if (categorySlug) params.set("category", categorySlug);
    if (minRent) params.set("minRent", minRent);
    if (maxRent) params.set("maxRent", maxRent);

    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-[#DCE5F2] shadow-2xl p-4 sm:p-5 text-[#10243E]"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {/* State */}
        <div className="space-y-1">
          <label
            htmlFor="hero-state"
            className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6B82] flex items-center gap-1"
          >
            <MapPin className="w-3 h-3 text-[#2563EB]" />
            State
          </label>
          <select
            id="hero-state"
            value={stateSlug}
            onChange={(e) => handleStateChange(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm font-medium focus:border-[#2563EB] focus:bg-white outline-none transition-colors"
          >
            <option value="">All States</option>
            {states.map((s) => (
              <option key={s.id} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* City / District */}
        <div className="space-y-1">
          <label
            htmlFor="hero-city"
            className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6B82]"
          >
            City / District
          </label>
          <select
            id="hero-city"
            value={citySlug}
            onChange={(e) => handleCityChange(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm font-medium focus:border-[#2563EB] focus:bg-white outline-none transition-colors"
          >
            <option value="">All Cities / Districts</option>
            {cities.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Locality */}
        <div className="space-y-1">
          <label
            htmlFor="hero-locality"
            className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6B82]"
          >
            Locality
          </label>
          <select
            id="hero-locality"
            value={localitySlug}
            onChange={(e) => setLocalitySlug(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm font-medium focus:border-[#2563EB] focus:bg-white outline-none transition-colors"
          >
            <option value="">All Localities</option>
            {localities.map((l) => (
              <option key={l.id} value={l.slug}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        {/* Property Category */}
        <div className="space-y-1">
          <label
            htmlFor="hero-category"
            className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6B82] flex items-center gap-1"
          >
            <Building2 className="w-3 h-3 text-[#2563EB]" />
            Category
          </label>
          <select
            id="hero-category"
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm font-medium focus:border-[#2563EB] focus:bg-white outline-none transition-colors"
          >
            <option value="">All Categories</option>
            <optgroup label="Residential">
              {residentialCategories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Commercial">
              {commercialCategories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* Min / Max Rent */}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label
              htmlFor="hero-min-rent"
              className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6B82] flex items-center gap-0.5"
            >
              <IndianRupee className="w-3 h-3 text-[#2563EB]" />
              Min Rent
            </label>
            <select
              id="hero-min-rent"
              value={minRent}
              onChange={(e) => setMinRent(e.target.value)}
              className="w-full h-11 px-2 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs sm:text-sm font-medium focus:border-[#2563EB] focus:bg-white outline-none"
            >
              {RENT_MIN_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label
              htmlFor="hero-max-rent"
              className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6B82]"
            >
              Max Rent
            </label>
            <select
              id="hero-max-rent"
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
              className="w-full h-11 px-2 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs sm:text-sm font-medium focus:border-[#2563EB] focus:bg-white outline-none"
            >
              {RENT_MAX_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search Submit */}
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full h-11 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </div>
      </div>
    </form>
  );
}
