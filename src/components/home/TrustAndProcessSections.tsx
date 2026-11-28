import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  KeyRound,
  Lock,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Discover or Register Needs",
    description:
      "Browse verified listings with hierarchical location filters or submit your tailored tenant requirement.",
    icon: Search,
  },
  {
    step: "02",
    title: "Operations Verification",
    description:
      "Our operations team validates property details and enquiry authenticity while keeping private contacts masked.",
    icon: ClipboardCheck,
  },
  {
    step: "03",
    title: "Guided Field Agent Visit",
    description:
      "A dedicated field agent schedules and conducts your site visit, capturing transparent feedback.",
    icon: Users,
  },
  {
    step: "04",
    title: "Written Terms & Handover",
    description:
      "Finalize lease duration, deposit, written terms, official receipts, and smooth key handover.",
    icon: KeyRound,
  },
];

const WHY_CHOOSE_US = [
  {
    title: "Privacy-First Architecture",
    description:
      "Owner phone numbers are masked (987XXXXX12) and exact flat numbers or KYC docs are never exposed publicly.",
    icon: Lock,
  },
  {
    title: "Admin-Verified Inventory",
    description:
      "Every residential and commercial listing passes moderation before appearing publicly — zero fabricated listings.",
    icon: ShieldCheck,
  },
  {
    title: "Transparent Written Terms",
    description:
      "Applicable terms, promotional offers, agreements, and official receipts are documented clearly at the right deal stage.",
    icon: FileText,
  },
  {
    title: "Hyper-Local Operational Depth",
    description:
      "Dedicated coverage across Palghar/Boisar, Mumbai, Faridabad, North & South Goa, and Surat micro-markets.",
    icon: Award,
  },
];

const SAMPLE_STORIES = [
  {
    id: "story-1",
    persona: "Sample Tenant Story · Boisar East",
    name: "Rohan K. (Illustrative Profile)",
    role: "Tarapur MIDC Engineer · 1 BHK Rental",
    quote:
      "Having verified 1 BHK options near Boisar station with scheduled weekend visits saved days of unorganized calls.",
  },
  {
    id: "story-2",
    persona: "Sample Property Owner Story · Palghar West",
    name: "Meera D. (Illustrative Profile)",
    role: "Homeowner · 2 BHK Family Residence",
    quote:
      "My direct phone number stayed private online while the operations team coordinated serious, screened family visits.",
  },
  {
    id: "story-3",
    persona: "Sample Commercial Tenant Story · Surat",
    name: "Vikram P. (Illustrative Profile)",
    role: "Retail Partner · Vesu Showroom",
    quote:
      "Clear carpet-area specs, highway frontage details, and structured agreement timelines helped us open smoothly.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-16 bg-white border-y border-[#E6ECF5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Structured Rental Workflow"
          title="How Flat on Rent Works"
          description="A transparent, coordinated four-step journey from property discovery to documented key handover."
          actionLabel="Read Full Process"
          actionHref="/how-it-works"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {HOW_IT_WORKS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="card-surface p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-2xl font-extrabold text-[#DCE5F2] font-[var(--font-manrope)]">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#10243E]">{item.title}</h3>
                <p className="text-sm text-[#5B6B82] leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function WhyChooseUsSection() {
  return (
    <section className="py-16 bg-[#10243E] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#D6A84F]">
            Why Choose Flat on Rent
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Built for Trust, Privacy, and Operational Accountability
          </h2>
          <p className="text-sm sm:text-base text-slate-300">
            Unlike unmoderated classified boards, Flat on Rent governs every listing,
            enquiry, site visit, and deal milestone.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {WHY_CHOOSE_US.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl bg-white/5 border border-white/10 p-6 flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function SampleTestimonialsSection() {
  return (
    <section className="py-16 bg-[#F7F9FC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#16A36A]" />
              Customer Experiences (Fictional Illustrative Samples)
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#10243E]">
              Designed Around Real Tenant &amp; Owner Journeys
            </h2>
            <p className="text-xs sm:text-sm text-[#5B6B82]">
              Note: The cards below are clearly labeled fictional sample scenarios
              demonstrating how Flat on Rent serves different user journeys.
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold self-start">
            Fictional Sample Data
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SAMPLE_STORIES.map((story) => (
            <div key={story.id} className="card-surface p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <span className="inline-block text-[11px] font-semibold text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-md">
                  {story.persona}
                </span>
                <p className="text-sm text-[#10243E] leading-relaxed italic">
                  &ldquo;{story.quote}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-[#EDF2F7]">
                <div className="text-sm font-bold text-[#10243E]">{story.name}</div>
                <div className="text-xs text-[#5B6B82]">{story.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaSection() {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[20px] bg-[#10243E] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 border border-white/10 shadow-xl">
          <div className="max-w-2xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D6A84F]">
              Get Started Today
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white leading-tight">
              Ready to Rent a Home or List Your Property Safely?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Create your Owner, Tenant, or Broker account to experience verified
              rental workflows across Haryana, Maharashtra, Goa, and Gujarat.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/signup?role=owner"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
            >
              <span>List a Property</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/properties"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#10243E] hover:bg-slate-100 text-sm font-semibold transition-colors"
            >
              <span>Browse Rentals</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
