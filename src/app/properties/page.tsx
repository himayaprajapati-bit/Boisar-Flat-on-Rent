import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PropertyExplorer } from "@/components/property/PropertyExplorer";
import { PropertyFilterParams } from "@/types/marketplace";
import { loadApprovedProperties } from "@/lib/data/marketplace";
import { loadPlatformTaxonomies } from "@/lib/data/taxonomies";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Rental Properties",
  description:
    "Browse verified residential and commercial rental properties across Boisar, Palghar, Mumbai, Faridabad, Goa, and Surat.",
};

export default async function AllPropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, propData, taxonomies] = await Promise.all([
    searchParams,
    loadApprovedProperties(),
    loadPlatformTaxonomies(),
  ]);

  const initialFilters: Partial<PropertyFilterParams> = {
    state: typeof sp.state === "string" ? sp.state : undefined,
    city: typeof sp.city === "string" ? sp.city : undefined,
    locality: typeof sp.locality === "string" ? sp.locality : undefined,
    category: typeof sp.category === "string" ? sp.category : undefined,
    minRent: typeof sp.minRent === "string" && sp.minRent ? Number(sp.minRent) : undefined,
    maxRent: typeof sp.maxRent === "string" && sp.maxRent ? Number(sp.maxRent) : undefined,
    sort:
      sp.sort === "newest" || sp.sort === "rent_asc" || sp.sort === "rent_desc"
        ? sp.sort
        : "featured",
  };

  return (
    <div>
      <PageHeader
        eyebrow="Verified Rental Directory"
        title="All Rental Properties"
        subtitle="Explore admin-approved residential homes and commercial spaces with transparent specifications and masked owner privacy."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "All Properties" }]}
      />
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PropertyExplorer
            initialProperties={propData.properties}
            locations={taxonomies.locations}
            categories={taxonomies.categories}
            fromDatabase={propData.fromDatabase}
            initialFilters={initialFilters}
          />
        </div>
      </section>
    </div>
  );
}
