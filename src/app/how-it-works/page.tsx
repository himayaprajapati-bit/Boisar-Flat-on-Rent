import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  FileCheck2,
  KeyRound,
  Search,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Learn how Flat on Rent coordinates property onboarding, moderation, privacy protection, guided site visits, and agreement handover.",
};

const PROCESS_STAGES = [
  {
    step: "Step 01",
    title: "Listing Submission & Moderation",
    detail:
      "Owners or approved brokers submit property specs, dimensions, rental terms, and 8–10 photographs. Every submission enters pending_review and is vetted by Operations/Admin before appearing publicly.",
    icon: Building2,
  },
  {
    step: "Step 02",
    title: "Smart Search & Honest Matching",
    detail:
      "Tenants filter by State → City/District → Locality, category, furnishing, and budget. If no verified property matches, tenants can join a priority waitlist without seeing fabricated results.",
    icon: Search,
  },
  {
    step: "Step 03",
    title: "Enquiry Verification & Privacy Shield",
    detail:
      "When a tenant submits interest, a unique enquiry ID is created. Owner phone numbers stay masked (e.g., 987XXXXX12) and private flat numbers or KYC files remain strictly confidential.",
    icon: ShieldCheck,
  },
  {
    step: "Step 04",
    title: "Field Agent Assignment & Guided Visit",
    detail:
      "Operations assigns a local Field Agent who coordinates both owner and tenant, schedules the site visit, conducts the inspection, and records transparent visit feedback.",
    icon: UserCheck,
  },
  {
    step: "Step 05",
    title: "Negotiation & Written Deal Terms",
    detail:
      "Confirmed visits move to structured negotiation covering monthly rent, security deposit, maintenance, and 11-month or 36-month agreement duration.",
    icon: ClipboardCheck,
  },
  {
    step: "Step 06",
    title: "Agreement, Receipts & Handover",
    detail:
      "Applicable written terms are documented transparently for each authorized party with official receipts, followed by agreement execution and key handover.",
    icon: KeyRound,
  },
];

export default function HowItWorksPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Managed Marketplace Process"
        title="How Flat on Rent Works"
        subtitle="A structured, privacy-first workflow uniting Owners, Tenants, Brokers, and dedicated Field Operations."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "How It Works" }]}
      />

      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROCESS_STAGES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card-surface p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB] bg-blue-50 px-3 py-1 rounded-full">
                      {item.step}
                    </span>
                    <Icon className="w-5 h-5 text-[#10243E]" />
                  </div>
                  <h2 className="text-lg font-bold text-[#10243E]">{item.title}</h2>
                  <p className="text-sm text-[#5B6B82] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Role CTA Strip */}
          <div className="card-surface p-8 bg-[#10243E] text-white border-0 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <FileCheck2 className="w-6 h-6 text-[#D6A84F]" />
              <h3 className="text-lg font-bold">For Property Owners</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Keep your direct phone number and documents private while reaching
                screened, genuine tenants.
              </p>
              <Link
                href="/signup?role=owner"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#D6A84F] pt-1"
              >
                Register as Owner <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2">
              <Search className="w-6 h-6 text-[#2563EB]" />
              <h3 className="text-lg font-bold">For Tenants</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Browse verified properties or save your exact requirement for honest,
                guided home visits.
              </p>
              <Link
                href="/signup?role=tenant"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 pt-1"
              >
                Register as Tenant <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2">
              <UserCheck className="w-6 h-6 text-[#16A36A]" />
              <h3 className="text-lg font-bold">For Verified Brokers</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Onboard your agency, submit verified listings in your service
                localities, and manage assigned tasks.
              </p>
              <Link
                href="/signup?role=broker"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 pt-1"
              >
                Register as Broker <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
