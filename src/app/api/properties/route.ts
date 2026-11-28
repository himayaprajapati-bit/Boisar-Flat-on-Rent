import { NextResponse } from "next/server";
import {
  filterPropertiesList,
  loadApprovedProperties,
} from "@/lib/data/marketplace";
import { PropertyFilterParams, PropertySegment } from "@/types/marketplace";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const { properties, fromDatabase } = await loadApprovedProperties();

  const segmentParam = searchParams.get("segment");
  const segment: PropertySegment | "all" | undefined =
    segmentParam === "residential" ||
    segmentParam === "commercial" ||
    segmentParam === "all"
      ? segmentParam
      : undefined;

  const sortParam = searchParams.get("sort");
  const sort: PropertyFilterParams["sort"] =
    sortParam === "newest" ||
    sortParam === "rent_asc" ||
    sortParam === "rent_desc"
      ? sortParam
      : "featured";

  const minRentRaw = searchParams.get("minRent");
  const maxRentRaw = searchParams.get("maxRent");

  const filtered = filterPropertiesList(properties, {
    state: searchParams.get("state") || undefined,
    city: searchParams.get("city") || undefined,
    locality: searchParams.get("locality") || undefined,
    segment,
    category: searchParams.get("category") || undefined,
    minRent: minRentRaw ? Number(minRentRaw) : undefined,
    maxRent: maxRentRaw ? Number(maxRentRaw) : undefined,
    furnishing: searchParams.get("furnishing") || undefined,
    brokerageFreeOnly: searchParams.get("brokerageFreeOnly") === "true",
    search: searchParams.get("search") || undefined,
    sort,
  });

  return NextResponse.json({
    ok: true,
    fromDatabase,
    count: filtered.length,
    properties: filtered,
  });
}
