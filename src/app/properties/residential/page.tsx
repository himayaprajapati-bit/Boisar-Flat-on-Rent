import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PropertyExplorer } from "@/components/property/PropertyExplorer";
import { loadApprovedProperties } from "@/lib/data/marketplace";
import { loadPlatformTaxonomies } from "@/lib/data/taxonomies";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Residential Properties for Rent",
  description:
    "Verified 1 RK, 1 BHK, 2 BHK, 3 BHK, 4 BHK, independent floors, villas, and studio apartments for rent in India.",
};

export default async function ResidentialPropertiesPage() {
  const [propData, taxonomies] = await Promise.all([
    loadApprovedProperties(),
    loadPlatformTaxonomies(),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Homes & Apartments"
        title="Residential Rental Properties"
        subtitle="Discover comfortable 1 RK, 1 BHK, 2 BHK, 3 BHK flats, independent floors, villas, and studio homes across our verified regions."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Properties", href: "/properties" },
          { label: "Residential" },
        ]}
      />
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PropertyExplorer
            initialProperties={propData.properties}
            locations={taxonomies.locations}
            categories={taxonomies.categories}
            fromDatabase={propData.fromDatabase}
            defaultSegment="residential"
            hideSegmentToggle
          />
        </div>
      </section>
    </div>
  );
}
