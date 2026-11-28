export interface MatchWeights {
  location: number;
  category: number;
  rentRange: number;
  bedrooms: number;
  bathrooms: number;
  furnishing: number;
  area: number;
  parking: number;
  amenities: number;
  availability: number;
}

export const DEFAULT_MATCH_WEIGHTS: MatchWeights = {
  location: 25,
  category: 15,
  rentRange: 20,
  bedrooms: 10,
  bathrooms: 5,
  furnishing: 8,
  area: 5,
  parking: 4,
  amenities: 5,
  availability: 3,
};

export const MINIMUM_GENUINE_MATCH_SCORE = 55;

export interface MatchableRequirement {
  id: string;
  segment: "residential" | "commercial";
  categoryId: string | null;
  minRent: number;
  maxRent: number;
  preferredLocationIds: string[];
  minBedrooms: number;
  minBathrooms: number;
  furnishingPreference: string | null;
  minArea: number | null;
  parkingRequired: boolean;
  requiredAmenityIds: string[];
}

export interface MatchableProperty {
  id: string;
  propertyCode: string;
  status: string;
  segment: "residential" | "commercial";
  categoryId: string;
  stateId: string;
  cityId: string;
  localityId: string;
  monthlyRent: number;
  bedrooms: number;
  bathrooms: number;
  furnishing: string;
  carpetArea: number;
  coveredParking: number;
  openParking: number;
  availabilityStatus: string;
  amenityIds: string[];
}

export interface PropertyMatchEvaluation {
  propertyId: string;
  propertyCode: string;
  isGenuineMatch: boolean;
  score: number;
  breakdown: Record<keyof MatchWeights, number>;
  disqualificationReason?: string;
}

export function evaluatePropertyMatch(
  req: MatchableRequirement,
  prop: MatchableProperty,
  weights: MatchWeights = DEFAULT_MATCH_WEIGHTS
): PropertyMatchEvaluation {
  const emptyBreakdown: Record<keyof MatchWeights, number> = {
    location: 0,
    category: 0,
    rentRange: 0,
    bedrooms: 0,
    bathrooms: 0,
    furnishing: 0,
    area: 0,
    parking: 0,
    amenities: 0,
    availability: 0,
  };

  // Strict moderation gate: only approved listings can ever match
  if (prop.status !== "approved") {
    return {
      propertyId: prop.id,
      propertyCode: prop.propertyCode,
      isGenuineMatch: false,
      score: 0,
      breakdown: emptyBreakdown,
      disqualificationReason: "Property is not approved.",
    };
  }

  // Strict segment compatibility
  if (prop.segment !== req.segment) {
    return {
      propertyId: prop.id,
      propertyCode: prop.propertyCode,
      isGenuineMatch: false,
      score: 0,
      breakdown: emptyBreakdown,
      disqualificationReason: "Property segment does not match requirement.",
    };
  }

  // Location check (hard filter when preferred localities are specified)
  const locationMatch =
    req.preferredLocationIds.length === 0 ||
    req.preferredLocationIds.includes(prop.localityId) ||
    req.preferredLocationIds.includes(prop.cityId) ||
    req.preferredLocationIds.includes(prop.stateId);

  if (!locationMatch) {
    return {
      propertyId: prop.id,
      propertyCode: prop.propertyCode,
      isGenuineMatch: false,
      score: 0,
      breakdown: emptyBreakdown,
      disqualificationReason: "Outside preferred locations.",
    };
  }

  // Rent range check (allow <= 10% flex above maxRent for partial score; > 25% over disqualifies)
  if (prop.monthlyRent > req.maxRent * 1.25 || prop.monthlyRent < req.minRent * 0.5) {
    return {
      propertyId: prop.id,
      propertyCode: prop.propertyCode,
      isGenuineMatch: false,
      score: 0,
      breakdown: emptyBreakdown,
      disqualificationReason: "Monthly rent outside genuine budget band.",
    };
  }

  const breakdown = { ...emptyBreakdown };
  breakdown.location = weights.location;

  // Category
  if (!req.categoryId || req.categoryId === prop.categoryId) {
    breakdown.category = weights.category;
  }

  // Rent Range
  if (prop.monthlyRent >= req.minRent && prop.monthlyRent <= req.maxRent) {
    breakdown.rentRange = weights.rentRange;
  } else if (prop.monthlyRent <= req.maxRent * 1.1) {
    breakdown.rentRange = Math.round(weights.rentRange * 0.6);
  } else {
    breakdown.rentRange = Math.round(weights.rentRange * 0.25);
  }

  // Bedrooms
  if (prop.bedrooms >= req.minBedrooms) {
    breakdown.bedrooms = weights.bedrooms;
  }

  // Bathrooms
  if (prop.bathrooms >= req.minBathrooms) {
    breakdown.bathrooms = weights.bathrooms;
  }

  // Furnishing
  if (!req.furnishingPreference || req.furnishingPreference === prop.furnishing) {
    breakdown.furnishing = weights.furnishing;
  }

  // Carpet Area
  if (!req.minArea || prop.carpetArea >= req.minArea) {
    breakdown.area = weights.area;
  } else if (prop.carpetArea >= req.minArea * 0.85) {
    breakdown.area = Math.round(weights.area * 0.5);
  }

  // Parking
  const totalParking = prop.coveredParking + prop.openParking;
  if (!req.parkingRequired || totalParking > 0) {
    breakdown.parking = weights.parking;
  }

  // Amenities
  if (req.requiredAmenityIds.length === 0) {
    breakdown.amenities = weights.amenities;
  } else {
    const matchedAmenities = req.requiredAmenityIds.filter((a) =>
      prop.amenityIds.includes(a)
    ).length;
    breakdown.amenities = Math.round(
      weights.amenities * (matchedAmenities / req.requiredAmenityIds.length)
    );
  }

  // Availability
  if (prop.availabilityStatus === "Immediate" || prop.availabilityStatus === "Available") {
    breakdown.availability = weights.availability;
  } else {
    breakdown.availability = Math.round(weights.availability * 0.6);
  }

  const totalScore = Math.min(
    100,
    Object.values(breakdown).reduce((sum, val) => sum + val, 0)
  );

  return {
    propertyId: prop.id,
    propertyCode: prop.propertyCode,
    isGenuineMatch: totalScore >= MINIMUM_GENUINE_MATCH_SCORE,
    score: totalScore,
    breakdown,
  };
}

export function findGenuineMatches(
  req: MatchableRequirement,
  properties: MatchableProperty[],
  weights: MatchWeights = DEFAULT_MATCH_WEIGHTS
): PropertyMatchEvaluation[] {
  return properties
    .map((p) => evaluatePropertyMatch(req, p, weights))
    .filter((res) => res.isGenuineMatch)
    .sort((a, b) => b.score - a.score);
}
