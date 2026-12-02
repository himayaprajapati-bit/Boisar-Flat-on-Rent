import { LocationNode } from "@/types/marketplace";

export const LOCATIONS: LocationNode[] = [
  // STATES
  {
    id: "state-hr",
    name: "Haryana",
    slug: "haryana",
    level: "state",
    parentId: null,
    sortOrder: 1,
    isActive: true,
    tagline: "Planned NCR residential corridors and industrial-commercial hubs.",
  },
  {
    id: "state-mh",
    name: "Maharashtra",
    slug: "maharashtra",
    level: "state",
    parentId: null,
    sortOrder: 2,
    isActive: true,
    tagline: "From Mumbai metro precincts to high-growth Palghar & Boisar suburbs.",
  },
  {
    id: "state-ga",
    name: "Goa",
    slug: "goa",
    level: "state",
    parentId: null,
    sortOrder: 3,
    isActive: true,
    tagline: "Coastal villas, boutique residences, and thriving co-working hubs.",
  },
  {
    id: "state-gj",
    name: "Gujarat",
    slug: "gujarat",
    level: "state",
    parentId: null,
    sortOrder: 4,
    isActive: true,
    tagline: "Modern gated apartments and high-street commercial districts in Surat.",
  },
  {
    id: "state-dl",
    name: "Delhi NCR",
    slug: "delhi-ncr",
    level: "state",
    parentId: null,
    sortOrder: 5,
    isActive: true,
    tagline: "Metro-connected capital residential enclaves, builder floors, and commercial hubs.",
  },

  // CITIES / DISTRICTS
  {
    id: "city-delhi",
    name: "Delhi",
    slug: "delhi",
    level: "city",
    parentId: "state-dl",
    sortOrder: 0,
    isActive: true,
    tagline: "South & West Delhi builder floors, Connaught Place offices, and Metro-linked colonies.",
    highlights: ["Delhi Metro access", "South Delhi builder floors", "CP & Aerocity business hubs"],
  },
  {
    id: "city-faridabad",
    name: "Faridabad",
    slug: "faridabad",
    level: "city",
    parentId: "state-hr",
    sortOrder: 1,
    isActive: true,
    tagline: "Well-connected NCR sectors, independent floors, and commercial complexes.",
    highlights: ["Metro connectivity", "Planned HUDA sectors", "Greater Faridabad townships"],
  },
  {
    id: "city-mumbai",
    name: "Mumbai",
    slug: "mumbai",
    level: "city",
    parentId: "state-mh",
    sortOrder: 2,
    isActive: true,
    tagline: "Western, Central, Harbour suburbs plus Thane & Navi Mumbai nodes.",
    highlights: ["Business hubs", "Suburban rail & Metro", "High rental liquidity"],
  },
  {
    id: "city-palghar",
    name: "Palghar District",
    slug: "palghar-district",
    level: "city",
    parentId: "state-mh",
    sortOrder: 3,
    isActive: true,
    tagline: "Affordable family townships, Boisar MIDC corridors, and Vasai-Virar hubs.",
    highlights: ["Boisar & Tarapur MIDC", "Western Railway line", "Value-for-money 1 & 2 BHKs"],
  },
  {
    id: "city-north-goa",
    name: "North Goa",
    slug: "north-goa",
    level: "city",
    parentId: "state-ga",
    sortOrder: 4,
    isActive: true,
    tagline: "Panaji city apartments, Mapusa residences, and coastal villas.",
    highlights: ["Panaji & Porvorim", "Coastal lifestyle", "Long-stay villas & studios"],
  },
  {
    id: "city-south-goa",
    name: "South Goa",
    slug: "south-goa",
    level: "city",
    parentId: "state-ga",
    sortOrder: 5,
    isActive: true,
    tagline: "Peaceful gated homes around Margao, Vasco, Ponda, and Colva.",
    highlights: ["Margao commercial center", "Dabolim airport access", "Serene beaches"],
  },
  {
    id: "city-surat",
    name: "Surat",
    slug: "surat",
    level: "city",
    parentId: "state-gj",
    sortOrder: 6,
    isActive: true,
    tagline: "Upscale riverside neighbourhoods, diamond & textile business corridors.",
    highlights: ["Adajan & Vesu", "Wide BRTS roads", "Premium 3 BHK & showrooms"],
  },

  // A. HARYANA — FARIDABAD LOCALITIES
  ...[
    "NIT",
    "Sector 15",
    "Sector 16",
    "Sector 21",
    "Sector 28",
    "Sector 37",
    "Greater Faridabad",
    "Neharpar",
    "Old Faridabad",
    "Ballabgarh",
  ].map((name, idx) => ({
    id: `loc-fbd-${idx + 1}`,
    name,
    slug: `faridabad-${name.toLowerCase().replace(/\s+/g, "-")}`,
    level: "locality" as const,
    parentId: "city-faridabad",
    sortOrder: idx + 1,
    isActive: true,
  })),

  // B. MAHARASHTRA — MUMBAI LOCALITIES
  ...[
    "Andheri",
    "Bandra",
    "Borivali",
    "Kandivali",
    "Malad",
    "Goregaon",
    "Powai",
    "Kurla",
    "Chembur",
    "Thane",
    "Navi Mumbai",
  ].map((name, idx) => ({
    id: `loc-mum-${idx + 1}`,
    name,
    slug: `mumbai-${name.toLowerCase().replace(/\s+/g, "-")}`,
    level: "locality" as const,
    parentId: "city-mumbai",
    sortOrder: idx + 1,
    isActive: true,
  })),

  // C. MAHARASHTRA — PALGHAR DISTRICT LOCALITIES
  ...[
    "Boisar",
    "Palghar",
    "Virar",
    "Nalasopara",
    "Vasai",
    "Dahanu",
    "Tarapur",
    "Manor",
    "Saphale",
    "Kelwa",
    "Vangaon",
    "Jawhar",
    "Wada",
    "Vikramgad",
  ].map((name, idx) => ({
    id: `loc-pal-${idx + 1}`,
    name,
    slug: `palghar-${name.toLowerCase().replace(/\s+/g, "-")}`,
    level: "locality" as const,
    parentId: "city-palghar",
    sortOrder: idx + 1,
    isActive: true,
  })),

  // D. GOA — NORTH GOA LOCALITIES
  ...[
    "Panaji",
    "Mapusa",
    "Porvorim",
    "Siolim",
    "Anjuna",
    "Vagator",
    "Calangute",
    "Candolim",
    "Bicholim",
    "Pernem",
  ].map((name, idx) => ({
    id: `loc-ngoa-${idx + 1}`,
    name,
    slug: `north-goa-${name.toLowerCase().replace(/\s+/g, "-")}`,
    level: "locality" as const,
    parentId: "city-north-goa",
    sortOrder: idx + 1,
    isActive: true,
  })),

  // E. GOA — SOUTH GOA LOCALITIES
  ...[
    "Margao",
    "Vasco",
    "Ponda",
    "Colva",
    "Benaulim",
    "Cavelossim",
    "Canacona",
    "Palolem",
    "Quepem",
  ].map((name, idx) => ({
    id: `loc-sgoa-${idx + 1}`,
    name,
    slug: `south-goa-${name.toLowerCase().replace(/\s+/g, "-")}`,
    level: "locality" as const,
    parentId: "city-south-goa",
    sortOrder: idx + 1,
    isActive: true,
  })),

  // F. GUJARAT — SURAT LOCALITIES
  ...[
    "Adajan",
    "Vesu",
    "Piplod",
    "City Light",
    "Pal",
    "Althan",
    "Varachha",
    "Katargam",
    "Udhna",
    "Dindoli",
    "Jahangirpura",
  ].map((name, idx) => ({
    id: `loc-sur-${idx + 1}`,
    name,
    slug: `surat-${name.toLowerCase().replace(/\s+/g, "-")}`,
    level: "locality" as const,
    parentId: "city-surat",
    sortOrder: idx + 1,
    isActive: true,
  })),
  // G. DELHI NCR — DELHI LOCALITIES
  ...[
    "Connaught Place",
    "Saket",
    "Dwarka",
    "Rohini",
    "Vasant Kunj",
    "South Extension",
  ].map((name, idx) => ({
    id: `loc-del-${idx + 1}`,
    name,
    slug: `delhi-${name.toLowerCase().replace(/\s+/g, "-")}`,
    level: "locality" as const,
    parentId: "city-delhi",
    sortOrder: idx + 1,
    isActive: true,
  })),
];

export function getStates(): LocationNode[] {
  return LOCATIONS.filter((l) => l.level === "state" && l.isActive).sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

export function getCitiesByState(stateSlug?: string): LocationNode[] {
  const cities = LOCATIONS.filter((l) => l.level === "city" && l.isActive);
  if (!stateSlug) return cities.sort((a, b) => a.sortOrder - b.sortOrder);
  const state = LOCATIONS.find((l) => l.level === "state" && l.slug === stateSlug);
  if (!state) return [];
  return cities
    .filter((c) => c.parentId === state.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getLocalitiesByCity(citySlug?: string): LocationNode[] {
  const localities = LOCATIONS.filter((l) => l.level === "locality" && l.isActive);
  if (!citySlug) return localities.sort((a, b) => a.sortOrder - b.sortOrder);
  const city = LOCATIONS.find((l) => l.level === "city" && l.slug === citySlug);
  if (!city) return [];
  return localities
    .filter((loc) => loc.parentId === city.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getLocationBySlug(slug: string): LocationNode | undefined {
  return LOCATIONS.find((l) => l.slug === slug && l.isActive);
}
