import type { Metadata } from "next";
import { ShieldCheck, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PropertyExplorer } from "@/components/property/PropertyExplorer";
import { loadApprovedProperties } from "@/lib/data/marketplace";
import { loadPlatformTaxonomies } from "@/lib/data/taxonomies";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Brokerage-Free Promotional Offers",
  description:
    "Explore verified rental listings currently featured under promotional zero-brokerage offers on Flat on Rent.",
};

export default async function BrokerageFreeOffersPage() {
  const [propData, taxonomies] = await Promise.all([
    loadApprovedProperties(),
    loadPlatformTaxonomies(),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Promotional Campaigns"
        title="Brokerage-Free Rental Offers"
        subtitle="Discover select residential and commercial properties eligible for promotional zero-brokerage or owner-fee-waived campaigns."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Brokerage-Free Offers" },
        ]}
      />

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="card-surface p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-l-4 border-l-[#D6A84F]">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D6A84F]">
                <Sparkles className="w-4 h-4" />
                Transparent Offer Policy
              </div>
              <h2 className="text-lg font-bold text-[#10243E]">
                Written Offer Terms Shared Privately With Verified Parties
              </h2>
              <p className="text-xs sm:text-sm text-[#5B6B82] max-w-3xl leading-relaxed">
                Promotional waivers apply based on campaign validity, locality, and
                property eligibility. Applicable written terms and official receipts
                are shared securely with authorized parties at the deal stage.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-[#16A36A] text-xs font-semibold shrink-0">
              <ShieldCheck className="w-4 h-4" />
              Verified Offers Only
            </span>
          </div>

          <PropertyExplorer
            initialProperties={propData.properties}
            locations={taxonomies.locations}
            categories={taxonomies.categories}
            fromDatabase={propData.fromDatabase}
            defaultBrokerageFreeOnly
          />
        </div>
      </section>
    </div>
  );
}
