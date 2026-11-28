import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Flat on Rent collects, protects, masks, and retains owner, tenant, and broker information in accordance with Indian data protection principles.",
};

export default function PrivacyPolicyPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Legal & Data Governance"
        title="Privacy Policy"
        subtitle="How Flat on Rent safeguards user identity documents, contact details, and rental transaction records."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
      />

      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card-surface p-6 sm:p-10 space-y-7 text-sm sm:text-base text-[#5B6B82] leading-relaxed">
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900">
              <strong>Legal Review Notice:</strong> This policy template and India&apos;s
              data protection obligations (including the Digital Personal Data Protection
              Act, 2023 and applicable rules) are subject to formal review by qualified
              legal counsel prior to commercial launch.
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#10243E]">1. Information We Collect</h2>
              <p>
                Depending on your role (Owner, Tenant, Broker, or Authorized Operations
                Staff), Flat on Rent collects registration details (name, email, mobile
                number), rental preferences, property specifications, and—for verified
                onboarding—identity or ownership documentation stored in private
                access-controlled storage buckets.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#10243E]">
                2. Public Privacy Masking &amp; Confidentiality
              </h2>
              <p>
                Public property pages never display full personal phone numbers, personal
                emails, exact residential flat/door numbers, identity documents,
                ownership deeds, or internal commercial terms. Phone numbers are masked
                publicly (for example, <code>987XXXXX12</code>) and shared only with
                explicitly authorized parties during scheduled site visits and active
                deals.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#10243E]">
                3. Media Metadata &amp; Document Security
              </h2>
              <p>
                Uploaded listing photography undergoes EXIF metadata stripping where
                feasible and receives platform watermarking prior to public display.
                Private identity and ownership files are accessible solely via signed,
                short-lived authorization URLs under strict Row Level Security (RLS)
                controls.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#10243E]">
                4. Data Retention &amp; Audit Integrity
              </h2>
              <p>
                Financial receipts, ledger entries, and statutory audit logs are retained
                for compliance and reconciliation purposes and are never silently deleted
                or altered. Users may request profile corrections or account closure via
                our Operations Support channel subject to statutory retention duties.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
