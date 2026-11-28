import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MapPin } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PropertyExplorer } from "@/components/property/PropertyExplorer";
import {
  filterLocalitiesByCity,
  loadPlatformTaxonomies,
} from "@/lib/data/taxonomies";
import { loadApprovedProperties } from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const taxonomies = await loadPlatformTaxonomies();
  const location = taxonomies.locations.find((l) => l.slug === slug);
  if (!location) return { title: "Location Not Found" };
  return {
    title: `Flats & Commercial Spaces for Rent in ${location.name}`,
    description:
      location.tagline ||
      `Explore verified residential and commercial rental properties in ${location.name} on Flat on Rent.`,
  };
}

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, taxonomies, propData] = await Promise.all([
    params,
    loadPlatformTaxonomies(),
    loadApprovedProperties(),
  ]);

  const location = taxonomies.locations.find((l) => l.slug === slug);
  if (!location) notFound();

  const parentState =
    location.level === "city"
      ? taxonomies.locations.find((l) => l.id === location.parentId)
      : undefined;

  const localities =
    location.level === "city"
      ? filterLocalitiesByCity(taxonomies.locations, location.slug)
      : [];

  return (
    <div>
      <PageHeader
        eyebrow={parentState ? `${parentState.name} · City / District` : "Service Area"}
        title={`Rental Properties in ${location.name}`}
        subtitle={
          location.tagline ||
          `Browse verified homes and commercial workspaces across ${location.name}.`
        }
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Locations", href: "/locations" },
          { label: location.name },
        ]}
      />

      <section className="py-12 space-y-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {localities.length > 0 && (
            <div className="card-surface p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#2563EB]" />
                  Covered Localities in {location.name} ({localities.length})
                </h2>
                {location.highlights && location.highlights.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {location.highlights.map((h) => (
                      <span
                        key={h}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#16A36A] bg-emerald-50 px-2.5 py-1 rounded-full"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {h}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {localities.map((loc) => (
                  <Link
                    key={loc.id}
                    href={`/properties?city=${location.slug}&locality=${loc.slug}`}
                    className="px-3 py-1.5 rounded-lg bg-[#F7F9FC] hover:bg-blue-50 text-xs font-semibold text-[#10243E] hover:text-[#2563EB] border border-[#E6ECF5] transition-colors"
                  >
                    {loc.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <PropertyExplorer
            initialProperties={propData.properties}
            locations={taxonomies.locations}
            categories={taxonomies.categories}
            fromDatabase={propData.fromDatabase}
            initialFilters={{
              state: parentState?.slug,
              city: location.level === "city" ? location.slug : undefined,
              locality: location.level === "locality" ? location.slug : undefined,
            }}
          />
        </div>
      </section>
    </div>
  );
}
