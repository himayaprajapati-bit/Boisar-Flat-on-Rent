import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { PropertyExplorer } from "@/components/property/PropertyExplorer";
import { loadPlatformTaxonomies } from "@/lib/data/taxonomies";
import { loadApprovedProperties } from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const taxonomies = await loadPlatformTaxonomies();
  const category = taxonomies.categories.find((c) => c.slug === slug);
  if (!category) return { title: "Category Not Found" };
  return {
    title: `${category.name} for Rent`,
    description:
      category.description ||
      `Browse verified ${category.name} properties for rent on Flat on Rent.`,
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, taxonomies, propData] = await Promise.all([
    params,
    loadPlatformTaxonomies(),
    loadApprovedProperties(),
  ]);

  const category = taxonomies.categories.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <div>
      <PageHeader
        eyebrow={`${category.segment === "residential" ? "Residential" : "Commercial"} Category`}
        title={`${category.name} for Rent`}
        subtitle={
          category.description ||
          `Browse verified ${category.name} spaces available for rent.`
        }
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/categories" },
          { label: category.name },
        ]}
      />
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PropertyExplorer
            initialProperties={propData.properties}
            locations={taxonomies.locations}
            categories={taxonomies.categories}
            fromDatabase={propData.fromDatabase}
            defaultSegment={category.segment}
            initialFilters={{ category: category.slug, segment: category.segment }}
          />
        </div>
      </section>
    </div>
  );
}
