import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Home } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  filterCategoriesBySegment,
  loadPlatformTaxonomies,
} from "@/lib/data/taxonomies";
import { loadApprovedProperties } from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Property Categories",
  description:
    "Browse all residential and commercial rental property categories on Flat on Rent.",
};

export default async function CategoriesPage() {
  const [taxonomies, propData] = await Promise.all([
    loadPlatformTaxonomies(),
    loadApprovedProperties(),
  ]);

  const residential = filterCategoriesBySegment(
    taxonomies.categories,
    "residential"
  );
  const commercial = filterCategoriesBySegment(
    taxonomies.categories,
    "commercial"
  );
  const approved = propData.properties;

  return (
    <div>
      <PageHeader
        eyebrow="Property Taxonomies"
        title="Property Categories"
        subtitle="Explore residential home formats and commercial property categories structured for transparent searching."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Property Categories" }]}
      />

      <section className="py-12 space-y-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#10243E]">
                Residential Categories ({residential.length})
              </h2>
              <p className="text-sm text-[#5B6B82]">
                From compact 1 RK &amp; Chawl units to 4 BHK flats, duplexes, bungalows, and villas.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {residential.map((cat) => {
              const count = approved.filter((p) => p.categorySlug === cat.slug).length;
              return (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="card-surface card-surface-hover p-5 flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-[#10243E] group-hover:text-[#2563EB] transition-colors">
                        {cat.name}
                      </h3>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#F7F9FC] text-[#5B6B82] border border-[#E6ECF5]">
                        {count}
                      </span>
                    </div>
                    {cat.description && (
                      <p className="text-xs text-[#5B6B82] leading-relaxed">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                    <span>Explore {cat.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#10243E] text-[#D6A84F] flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#10243E]">
                Commercial Categories ({commercial.length})
              </h2>
              <p className="text-sm text-[#5B6B82]">
                Corporate offices, retail shops, showrooms, warehouses, godowns, and co-working spaces.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {commercial.map((cat) => {
              const count = approved.filter((p) => p.categorySlug === cat.slug).length;
              return (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="card-surface card-surface-hover p-5 flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-[#10243E] group-hover:text-[#2563EB] transition-colors">
                        {cat.name}
                      </h3>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#F7F9FC] text-[#5B6B82] border border-[#E6ECF5]">
                        {count}
                      </span>
                    </div>
                    {cat.description && (
                      <p className="text-xs text-[#5B6B82] leading-relaxed">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                    <span>Explore {cat.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
