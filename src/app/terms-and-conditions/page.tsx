import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Platform Terms and Conditions governing owners, tenants, brokers, property moderation, and rental coordination on Flat on Rent.",
};

export default function TermsAndConditionsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Platform Governance"
        title="Terms &amp; Conditions"
        subtitle="Rules and responsibilities for property owners, tenants, brokers, and visitors using Flat on Rent."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Terms & Conditions" },
        ]}
      />

      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card-surface p-6 sm:p-10 space-y-7 text-sm sm:text-base text-[#5B6B82] leading-relaxed">
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900">
              <strong>Professional Review Notice:</strong> Applicable state rental laws,
              RERA applicability, agreement registration and stamp duty requirements, and
              tax treatment (including GST/TDS where applicable) remain subject to
              professional legal and accounting review.
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#10243E]">
                1. Intermediary Role &amp; Account Eligibility
              </h2>
              <p>
                Flat on Rent operates as a managed rental intermediary platform. Only
                Property Owners, Tenants, and Brokers may self-register publicly.
                Privileged operational and administrative roles are provisioned strictly by
                authorized platform administrators.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#10243E]">
                2. Property Listings &amp; Approval
              </h2>
              <p>
                Owners and approved brokers must provide accurate property details,
                authorized photographs, and genuine availability. All submitted listings
                enter <code>pending_review</code> and appear publicly only upon
                administrative approval.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#10243E]">
                3. Transparent Written Terms &amp; Receipts
              </h2>
              <p>
                Any applicable service/brokerage charges, promotional discounts, or
                waivers are communicated privately in writing to the relevant authorized
                party at the appropriate deal stage. Every collected cash payment is
                documented through an official receipt and immutable ledger entry. No
                online payment gateway is active in the initial release.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#10243E]">
                4. Prohibited Conduct
              </h2>
              <p>
                Users must not scrape data, attempt unauthorized bulk exports, bypass
                role-based access protections, submit misleading listings, or circumvent
                verification workflows.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
