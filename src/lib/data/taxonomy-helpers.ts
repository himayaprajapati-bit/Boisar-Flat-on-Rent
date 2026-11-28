import type { PropertySegment } from "@/types/marketplace";

export interface TaxonomyLocation {
  id: string;
  name: string;
  slug: string;
  level: "state" | "city" | "locality";
  parentId: string | null;
  tagline?: string;
  highlights?: string[];
  sortOrder?: number;
}

export interface TaxonomyCategory {
  id: string;
  name: string;
  slug: string;
  segment: PropertySegment;
  description?: string;
  sortOrder?: number;
}

export interface TaxonomyAmenity {
  id: string;
  name: string;
  slug: string;
}

export function filterStates(locations: TaxonomyLocation[]): TaxonomyLocation[] {
  return locations
    .filter((l) => l.level === "state")
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

export function filterCitiesByState(
  locations: TaxonomyLocation[],
  stateSlug?: string
): TaxonomyLocation[] {
  const cities = locations.filter((l) => l.level === "city");
  if (!stateSlug) {
    return cities.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  const state = locations.find(
    (l) => l.level === "state" && l.slug === stateSlug
  );
  if (!state) return [];
  return cities
    .filter((c) => c.parentId === state.id)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

export function filterLocalitiesByCity(
  locations: TaxonomyLocation[],
  citySlug?: string
): TaxonomyLocation[] {
  const localities = locations.filter((l) => l.level === "locality");
  if (!citySlug) {
    return localities.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  const city = locations.find((l) => l.level === "city" && l.slug === citySlug);
  if (!city) return [];
  return localities
    .filter((loc) => loc.parentId === city.id)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

export function filterCategoriesBySegment(
  categories: TaxonomyCategory[],
  segment?: PropertySegment | "all"
): TaxonomyCategory[] {
  if (!segment || segment === "all") {
    return [...categories].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  return categories
    .filter((c) => c.segment === segment)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}
