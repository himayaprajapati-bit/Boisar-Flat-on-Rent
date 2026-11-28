import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "Legal, compliance, and Phase 1 fictional demonstration data disclaimer for Flat on Rent.",
};

export default function DisclaimerPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Compliance & Accuracy"
        title="Disclaimer"
        subtitle="Important disclosures regarding demonstration data, legal/tax review, and third-party rental agreements."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Disclaimer" }]}
      />

      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card-surface p-6 sm:p-10 space-y-7 text-sm sm:text-base text-[#5B6B82] leading-relaxed">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#10243E]">
                1. Fictional Demonstration Data Notice (Phase 1)
              </h2>
              <p>
                All property listings (including codes such as <code>FOR-PAL-001</code>,{" "}
                <code>FOR-PAL-002</code>, <code>FOR-FBD-001</code>, and{" "}
                <code>FOR-SUR-001</code>), sample user scenarios, and contact numbers
                currently shown in the Phase 1 UI are clearly labeled fictional
                demonstration data and do not represent live, legally binding offers.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#10243E]">
                2. State Rental Laws, RERA, Stamp Duty &amp; Taxation
              </h2>
              <p>
                Rental laws, Leave and License / lease registration thresholds, stamp
                duty rates, RERA applicability for intermediaries/brokers, and applicable
                income tax or GST obligations vary across Indian states (including
                Maharashtra, Haryana, Goa, and Gujarat). All platform templates,
                agreements, and financial policies are subject to independent review by
                qualified legal and accounting professionals before production rollout.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#10243E]">
                3. Image Watermarking &amp; Content Protection
              </h2>
              <p>
                While Flat on Rent strips EXIF metadata where feasible and applies visual
                watermarks to published property images, no web platform can guarantee
                complete prevention of external screenshots or manual copying.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
