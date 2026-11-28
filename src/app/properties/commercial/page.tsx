import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PropertyExplorer } from "@/components/property/PropertyExplorer";
import { loadApprovedProperties } from "@/lib/data/marketplace";
import { loadPlatformTaxonomies } from "@/lib/data/taxonomies";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Commercial Properties for Rent",
  description:
    "Verified offices, retail shops, high-street showrooms, MIDC warehouses, godowns, and co-working spaces for rent.",
};

export default async function CommercialPropertiesPage() {
  const [propData, taxonomies] = await Promise.all([
    loadApprovedProperties(),
    loadPlatformTaxonomies(),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Workspaces & Industrial"
        title="Commercial Rental Properties"
        subtitle="Find corporate offices, retail showrooms, MIDC warehouses, and managed co-working spaces with verified specifications."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Properties", href: "/properties" },
          { label: "Commercial" },
        ]}
      />
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PropertyExplorer
            initialProperties={propData.properties}
            locations={taxonomies.locations}
            categories={taxonomies.categories}
            fromDatabase={propData.fromDatabase}
            defaultSegment="commercial"
            hideSegmentToggle
          />
        </div>
      </section>
    </div>
  );
}
