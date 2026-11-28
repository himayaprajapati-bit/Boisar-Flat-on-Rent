export type PropertySegment = "residential" | "commercial";

export type PropertyStatus =
  | "pending_review"
  | "approved"
  | "rejected"
  | "changes_requested"
  | "on_hold"
  | "suspended"
  | "archived";

export type FurnishingType = "Unfurnished" | "Semi-furnished" | "Fully furnished";

export type FacingDirection =
  | "North"
  | "South"
  | "East"
  | "West"
  | "North-East"
  | "North-West"
  | "South-East"
  | "South-West";

export type AvailabilityStatus = "Immediate" | "Within 15 Days" | "Next Month" | "Available";

export interface LocationNode {
  id: string;
  name: string;
  slug: string;
  level: "state" | "city" | "locality";
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  tagline?: string;
  highlights?: string[];
}

export interface PropertyCategory {
  id: string;
  name: string;
  slug: string;
  segment: PropertySegment;
  sortOrder: number;
  isActive: boolean;
  description: string;
}

export interface PublicProperty {
  id: string;
  propertyCode: string;
  slug: string;
  title: string;
  segment: PropertySegment;
  categorySlug: string;
  categoryName: string;
  stateSlug: string;
  stateName: string;
  citySlug: string;
  cityName: string;
  localitySlug: string;
  localityName: string;
  displayLocality: string;
  landmark: string;
  description: string;
  bedrooms: number;
  bathrooms: number;
  balcony: number;
  kitchen: number;
  drawingRoom: number;
  hall: number;
  furnishing: FurnishingType;
  facing: FacingDirection;
  kitchenDimensions: {
    lengthFt: number;
    widthFt: number;
  };
  carpetArea: number;
  builtUpArea: number;
  areaUnit: "sq ft" | "sq yd" | "sq m";
  coveredParking: number;
  openParking: number;
  monthlyRent: number;
  securityDeposit: number;
  maintenanceAmount: number;
  agreementDuration: string;
  availableFrom: string;
  availabilityStatus: AvailabilityStatus;
  images: string[];
  amenities: string[];
  status: PropertyStatus;
  isFeatured: boolean;
  isRecent: boolean;
  isBrokerageFreeOffer: boolean;
  offerBadgeText?: string;
  maskedContactPhone: string;
  isFictionalDemo: boolean;
  listedAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  category: string;
  author: {
    name: string;
    role: string;
  };
  publishedAt: string;
  readTime: string;
  featuredImage: string;
  tags: string[];
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
}

export interface PropertyFilterParams {
  state?: string;
  city?: string;
  locality?: string;
  segment?: PropertySegment | "all";
  category?: string;
  minRent?: number;
  maxRent?: number;
  furnishing?: string;
  brokerageFreeOnly?: boolean;
  search?: string;
  sort?: "featured" | "rent_asc" | "rent_desc" | "newest";
}
