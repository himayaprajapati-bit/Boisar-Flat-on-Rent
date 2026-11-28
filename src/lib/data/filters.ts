import type { PropertyFilterParams, PublicProperty } from "../../types/marketplace";

export const DEFAULT_PROPERTY_IMAGE = "/images/prop-2bhk-family.jpg";

export function resolvePublicPropertyImage(storagePath?: string | null): string {
  if (!storagePath) return DEFAULT_PROPERTY_IMAGE;
  if (
    storagePath.startsWith("/") ||
    storagePath.startsWith("http://") ||
    storagePath.startsWith("https://")
  ) {
    return storagePath;
  }
  return `/uploads/${storagePath.replace(/^\/+/, "")}`;
}

export function filterPropertiesList(
  properties: PublicProperty[],
  params: PropertyFilterParams
): PublicProperty[] {
  let list = [...properties];

  if (params.state) {
    list = list.filter((p) => p.stateSlug === params.state);
  }
  if (params.city) {
    list = list.filter((p) => p.citySlug === params.city);
  }
  if (params.locality) {
    list = list.filter((p) => p.localitySlug === params.locality);
  }
  if (params.segment && params.segment !== "all") {
    list = list.filter((p) => p.segment === params.segment);
  }
  if (params.category) {
    list = list.filter((p) => p.categorySlug === params.category);
  }
  if (
    params.minRent !== undefined &&
    !Number.isNaN(params.minRent) &&
    params.minRent > 0
  ) {
    list = list.filter((p) => p.monthlyRent >= params.minRent!);
  }
  if (
    params.maxRent !== undefined &&
    !Number.isNaN(params.maxRent) &&
    params.maxRent > 0
  ) {
    list = list.filter((p) => p.monthlyRent <= params.maxRent!);
  }
  if (params.furnishing && params.furnishing !== "all") {
    list = list.filter((p) => p.furnishing === params.furnishing);
  }
  if (params.brokerageFreeOnly) {
    list = list.filter((p) => p.isBrokerageFreeOffer);
  }
  if (params.search) {
    const q = params.search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.displayLocality.toLowerCase().includes(q) ||
          p.cityName.toLowerCase().includes(q) ||
          p.stateName.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.propertyCode.toLowerCase().includes(q)
      );
    }
  }

  switch (params.sort) {
    case "rent_asc":
      list.sort((a, b) => a.monthlyRent - b.monthlyRent);
      break;
    case "rent_desc":
      list.sort((a, b) => b.monthlyRent - a.monthlyRent);
      break;
    case "newest":
      list.sort(
        (a, b) =>
          new Date(b.listedAt).getTime() - new Date(a.listedAt).getTime()
      );
      break;
    case "featured":
    default:
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
      break;
  }

  return list;
}
