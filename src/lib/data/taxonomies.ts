import { createPublicClient } from "@/lib/local-db/server";
import { getOrLoadCached } from "@/lib/data/cache";
import { LOCATIONS } from "@/data/locations";
import { PROPERTY_CATEGORIES } from "@/data/categories";
import { PropertySegment } from "@/types/marketplace";
import {
  TaxonomyAmenity,
  TaxonomyCategory,
  TaxonomyLocation,
  filterCategoriesBySegment,
  filterCitiesByState,
  filterLocalitiesByCity,
  filterStates,
} from "./taxonomy-helpers";

export type { TaxonomyAmenity, TaxonomyCategory, TaxonomyLocation };
export {
  filterCategoriesBySegment,
  filterCitiesByState,
  filterLocalitiesByCity,
  filterStates,
};

export const FALLBACK_AMENITIES: TaxonomyAmenity[] = [
  "Lift",
  "Security",
  "CCTV",
  "Water supply",
  "Power backup",
  "Parking",
  "Garden",
  "Gym",
  "Swimming pool",
  "Clubhouse",
  "Furnished kitchen",
  "Modular kitchen",
  "Gated society",
  "Pet friendly",
].map((name, i) => ({
  id: `amenity-${i + 1}`,
  name,
  slug: name.toLowerCase().replace(/\s+/g, "-"),
}));

export async function loadPlatformTaxonomies(): Promise<{
  locations: TaxonomyLocation[];
  categories: TaxonomyCategory[];
  amenities: TaxonomyAmenity[];
  fromDatabase: boolean;
}> {
  return getOrLoadCached("taxonomies", fetchPlatformTaxonomiesFromSource);
}

async function fetchPlatformTaxonomiesFromSource(): Promise<{
  locations: TaxonomyLocation[];
  categories: TaxonomyCategory[];
  amenities: TaxonomyAmenity[];
  fromDatabase: boolean;
}> {
  try {
    const db = createPublicClient();
    const [locRes, catRes, amenRes] = await Promise.all([
      db
        .from("locations")
        .select("id, name, slug, level, parent_id, tagline, highlights, sort_order")
        .eq("is_active", true)
        .is("deleted_at", null)
        .order("sort_order", { ascending: true }),
      db
        .from("property_categories")
        .select("id, name, slug, segment, description, sort_order")
        .eq("is_active", true)
        .is("deleted_at", null)
        .order("sort_order", { ascending: true }),
      db
        .from("amenities")
        .select("id, name, slug")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
    ]);

    if (!locRes.error && !catRes.error && locRes.data && catRes.data) {
      return {
        locations: locRes.data.map((l) => ({
          id: l.id,
          name: l.name,
          slug: l.slug,
          level: l.level as "state" | "city" | "locality",
          parentId: l.parent_id,
          tagline: l.tagline || undefined,
          highlights: Array.isArray(l.highlights) ? l.highlights : undefined,
          sortOrder: l.sort_order ?? 0,
        })),
        categories: catRes.data.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          segment: c.segment as PropertySegment,
          description: c.description || "",
          sortOrder: c.sort_order ?? 0,
        })),
        amenities:
          !amenRes.error && amenRes.data
            ? amenRes.data.map((a) => ({
                id: String(a.id),
                name: String(a.name),
                slug: String(a.slug),
              }))
            : FALLBACK_AMENITIES,
        fromDatabase: true,
      };
    }
  } catch {
    // Fallback below
  }

  return {
    locations: LOCATIONS.map((l) => ({
      id: l.id,
      name: l.name,
      slug: l.slug,
      level: l.level,
      parentId: l.parentId,
      tagline: l.tagline,
      highlights: l.highlights,
      sortOrder: l.sortOrder,
    })),
    categories: PROPERTY_CATEGORIES.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      segment: c.segment,
      description: c.description,
      sortOrder: c.sortOrder,
    })),
    amenities: FALLBACK_AMENITIES,
    fromDatabase: false,
  };
}
