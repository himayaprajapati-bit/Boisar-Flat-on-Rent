import type { PropertySegment } from "@/types/marketplace";

const CATEGORY_IMAGES: Record<string, string> = {
  "1-rk": "/images/cat-1rk.jpg",
  chawl: "/images/cat-chawl.jpg",
  "1-bhk": "/images/prop-1bhk-modern.jpg",
  "2-bhk": "/images/prop-2bhk-family.jpg",
  "3-bhk": "/images/prop-3bhk-luxury.jpg",
  "4-bhk": "/images/hero-modern-apartment.jpg",
  "independent-floor": "/images/hero-villa-pool.jpg",
  bungalow: "/images/cat-bungalow.jpg",
  villa: "/images/prop-goa-villa.jpg",
  duplex: "/images/hero-luxury-flat.jpg",
  "farm-house": "/images/prop-goa-villa.jpg",
  "studio-apartment": "/images/prop-studio-rk.jpg",
  office: "/images/prop-commercial-office.jpg",
  shop: "/images/prop-commercial-showroom.jpg",
  showroom: "/images/prop-commercial-showroom.jpg",
  warehouse: "/images/cat-warehouse.jpg",
  godown: "/images/cat-warehouse.jpg",
  "industrial-space": "/images/cat-warehouse.jpg",
  "commercial-building": "/images/hero-city-skyline.jpg",
  "co-working-space": "/images/cat-coworking.jpg",
};

const LOCATION_IMAGES: Record<string, string> = {
  faridabad: "/images/loc-faridabad.jpg",
  delhi: "/images/loc-delhi.jpg",
  mumbai: "/images/loc-mumbai.jpg",
  "palghar-district": "/images/loc-palghar.jpg",
  "north-goa": "/images/loc-goa.jpg",
  "south-goa": "/images/prop-goa-villa.jpg",
  surat: "/images/loc-surat.jpg",
};

export function getCategoryImage(
  slug: string,
  segment?: PropertySegment
): string {
  if (CATEGORY_IMAGES[slug]) return CATEGORY_IMAGES[slug];
  return segment === "commercial"
    ? "/images/prop-commercial-office.jpg"
    : "/images/prop-2bhk-family.jpg";
}

export function getLocationImage(citySlug: string): string {
  return LOCATION_IMAGES[citySlug] || "/images/hero-city-skyline.jpg";
}
