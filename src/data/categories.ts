import { PropertyCategory, PropertySegment } from "@/types/marketplace";

export const PROPERTY_CATEGORIES: PropertyCategory[] = [
  // RESIDENTIAL (12)
  {
    id: "cat-res-1",
    name: "1 Room Kitchen / 1 RK",
    slug: "1-rk",
    segment: "residential",
    sortOrder: 1,
    isActive: true,
    description: "Smart single-room homes with a dedicated kitchen for solo professionals and students.",
  },
  {
    id: "cat-res-2",
    name: "Chawl",
    slug: "chawl",
    segment: "residential",
    sortOrder: 2,
    isActive: true,
    description: "Budget-friendly community housing units with convenient transit access.",
  },
  {
    id: "cat-res-3",
    name: "1 BHK",
    slug: "1-bhk",
    segment: "residential",
    sortOrder: 3,
    isActive: true,
    description: "Well-proportioned one-bedroom apartments ideal for couples and young professionals.",
  },
  {
    id: "cat-res-4",
    name: "2 BHK",
    slug: "2-bhk",
    segment: "residential",
    sortOrder: 4,
    isActive: true,
    description: "Popular family-sized two-bedroom flats in gated societies and builder floors.",
  },
  {
    id: "cat-res-5",
    name: "3 BHK",
    slug: "3-bhk",
    segment: "residential",
    sortOrder: 5,
    isActive: true,
    description: "Spacious three-bedroom residences with balconies and society amenities.",
  },
  {
    id: "cat-res-6",
    name: "4 BHK",
    slug: "4-bhk",
    segment: "residential",
    sortOrder: 6,
    isActive: true,
    description: "Expansive four-bedroom luxury apartments for large families and executive stays.",
  },
  {
    id: "cat-res-7",
    name: "Independent Floor",
    slug: "independent-floor",
    segment: "residential",
    sortOrder: 7,
    isActive: true,
    description: "Private full-floor residences offering quiet independence in plotted sectors.",
  },
  {
    id: "cat-res-8",
    name: "Bungalow",
    slug: "bungalow",
    segment: "residential",
    sortOrder: 8,
    isActive: true,
    description: "Stand-alone single or multi-level bungalows with private setbacks and parking.",
  },
  {
    id: "cat-res-9",
    name: "Villa",
    slug: "villa",
    segment: "residential",
    sortOrder: 9,
    isActive: true,
    description: "Premium gated villas with private gardens and resort-grade surroundings.",
  },
  {
    id: "cat-res-10",
    name: "Duplex",
    slug: "duplex",
    segment: "residential",
    sortOrder: 10,
    isActive: true,
    description: "Two-level interconnected residences with double-height living spaces.",
  },
  {
    id: "cat-res-11",
    name: "Farm House",
    slug: "farm-house",
    segment: "residential",
    sortOrder: 11,
    isActive: true,
    description: "Expansive green retreats ideal for peaceful long-term living.",
  },
  {
    id: "cat-res-12",
    name: "Studio Apartment",
    slug: "studio-apartment",
    segment: "residential",
    sortOrder: 12,
    isActive: true,
    description: "Contemporary open-plan studio living tailored for modern urban lifestyles.",
  },

  // COMMERCIAL (8)
  {
    id: "cat-com-1",
    name: "Office",
    slug: "office",
    segment: "commercial",
    sortOrder: 13,
    isActive: true,
    description: "Ready-to-move and bare-shell corporate office suites in prime business hubs.",
  },
  {
    id: "cat-com-2",
    name: "Shop",
    slug: "shop",
    segment: "commercial",
    sortOrder: 14,
    isActive: true,
    description: "High-visibility neighbourhood retail shops with strong footfall.",
  },
  {
    id: "cat-com-3",
    name: "Showroom",
    slug: "showroom",
    segment: "commercial",
    sortOrder: 15,
    isActive: true,
    description: "Wide-frontage glass showrooms on main arterial roads and commercial avenues.",
  },
  {
    id: "cat-com-4",
    name: "Warehouse",
    slug: "warehouse",
    segment: "commercial",
    sortOrder: 16,
    isActive: true,
    description: "High-clearance logistics and distribution spaces near industrial corridors.",
  },
  {
    id: "cat-com-5",
    name: "Godown",
    slug: "godown",
    segment: "commercial",
    sortOrder: 17,
    isActive: true,
    description: "Accessible ground-level storage godowns for wholesale and inventory operations.",
  },
  {
    id: "cat-com-6",
    name: "Industrial Space",
    slug: "industrial-space",
    segment: "commercial",
    sortOrder: 18,
    isActive: true,
    description: "MIDC and industrial-zone sheds with heavy power load and truck access.",
  },
  {
    id: "cat-com-7",
    name: "Commercial Building",
    slug: "commercial-building",
    segment: "commercial",
    sortOrder: 19,
    isActive: true,
    description: "Full standalone commercial blocks suitable for clinics, institutes, or HQs.",
  },
  {
    id: "cat-com-8",
    name: "Co-working Space",
    slug: "co-working-space",
    segment: "commercial",
    sortOrder: 20,
    isActive: true,
    description: "Flexible managed desks and private cabins with enterprise internet and meeting rooms.",
  },
];

export function getCategoriesBySegment(segment?: PropertySegment | "all"): PropertyCategory[] {
  const active = PROPERTY_CATEGORIES.filter((c) => c.isActive);
  if (!segment || segment === "all") {
    return active.sort((a, b) => a.sortOrder - b.sortOrder);
  }
  return active
    .filter((c) => c.segment === segment)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getCategoryBySlug(slug: string): PropertyCategory | undefined {
  return PROPERTY_CATEGORIES.find((c) => c.slug === slug && c.isActive);
}
