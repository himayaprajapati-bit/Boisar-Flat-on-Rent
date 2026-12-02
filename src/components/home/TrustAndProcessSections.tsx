"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  KeyRound,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Explore & Submit Request",
    description:
      "Search verified listings by state, city, and budget, or submit your exact rental requirement or property listing from your account.",
    icon: Search,
  },
  {
    step: "02",
    title: "Operations Verification & Match",
    description:
      "Flat on Rent reviews ownership details, approves quality listings, and notifies matched tenants without exposing private contact details.",
    icon: ClipboardCheck,
  },
  {
    step: "03",
    title: "Guided Field Visit",
    description:
      "Our local field agent schedules and accompanies your visit, records structured feedback, and coordinates clear written offer terms.",
    icon: MapPin,
  },
  {
    step: "04",
    title: "Agreement, Cash Settlement & Handover",
    description:
      "Once offer terms are accepted, our operations team finalizes documentation, processes cash brokerage with official receipts, and confirms handover.",
    icon: KeyRound,
  },
];

const WHY_CHOOSE_US = [
  {
    title: "Verified Inventory & Zero Spam",
    description:
      "Every property goes through structured verification and admin approval before appearing publicly.",
    icon: ShieldCheck,
  },
  {
    title: "Protected Owner & Tenant Privacy",
    description:
      "Direct phone numbers and exact unit doors stay protected until verified operations coordination.",
    icon: Lock,
  },
  {
    title: "Dedicated Field Agents Across 7+ Hubs",
    description:
      "On-ground representatives across Palghar, Boisar, Mumbai, Delhi, Faridabad, Goa, and Surat.",
    icon: FileCheck2,
  },
  {
    title: "Transparent Brokerage & Offers",
    description:
      "Official written terms, promotional zero-brokerage waivers where applicable, and verified receipts.",
    icon: Award,
  },
];

export interface TestimonialSlideItem {
  id: string;
  image: string;
  name: string;
  review: string;
  rating: number;
  location: string;
  subtitle: string;
}

const OWNER_TESTIMONIALS: TestimonialSlideItem[] = [
  {
    id: "owner-t1",
    image: "/images/avatars/owner-1.png",
    name: "Rajesh Deshmukh",
    review:
      "Listed my 2 BHK flat in Boisar East without worrying about spam broker calls. The operations team screened three working families and finalized a clean 11-month lease.",
    rating: 5,
    location: "Boisar East, Palghar",
    subtitle: "Property Owner · 2 BHK Apartment",
  },
  {
    id: "owner-t2",
    image: "/images/avatars/owner-2.png",
    name: "Sunita Menon",
    review:
      "Living outside Mumbai made coordinating flat keys difficult. Their field agent managed every weekend visit professionally and gave us official rent terms on record.",
    rating: 5,
    location: "Andheri West, Mumbai",
    subtitle: "Homeowner · 3 BHK Family Home",
  },
  {
    id: "owner-t3",
    image: "/images/avatars/owner-3.png",
    name: "Arvind Patwardhan",
    review:
      "My commercial shop near Sector 16 was leased smoothly within two weeks. Having KYC checks done upfront gave our family complete peace of mind.",
    rating: 4,
    location: "Sector 16, Faridabad",
    subtitle: "Owner · High-Street Commercial Shop",
  },
];

const TENANT_TESTIMONIALS: TestimonialSlideItem[] = [
  {
    id: "tenant-t1",
    image: "/images/avatars/tenant-1.png",
    name: "Neha Kulkarni",
    review:
      "As a relocating engineer, finding an affordable, clean 1 Room Kitchen near Tarapur MIDC took under 48 hours. Zero misleading photos and transparent deposit terms.",
    rating: 5,
    location: "Tarapur Road, Boisar",
    subtitle: "Tenant · 1 RK Studio",
  },
  {
    id: "tenant-t2",
    image: "/images/avatars/tenant-2.png",
    name: "Vikram Tiwari",
    review:
      "Submitted our 2 BHK requirement across Saket and Dwarka. The matched shortlist fit our metro commute and budget perfectly with guided field visits.",
    rating: 5,
    location: "Saket, New Delhi",
    subtitle: "Tenant · Family Builder Floor",
  },
  {
    id: "tenant-t3",
    image: "/images/avatars/tenant-3.png",
    name: "Ritu Sharma",
    review:
      "Picked a verified zero-brokerage promotional home in Vesu. Official cash settlement receipt and key handover were straightforward from start to finish.",
    rating: 5,
    location: "Vesu, Surat",
    subtitle: "Tenant · 3 BHK Society Flat",
  },
];

const BROKER_TESTIMONIALS: TestimonialSlideItem[] = [
  {
    id: "broker-t1",
    image: "/images/avatars/broker-1.png",
    name: "Kiran Hattangadi",
    review:
      "Managing verified Chawl, 1 RK, and 2 BHK inventory on Flat on Rent cut down duplicate leads dramatically. Every enquiry comes with a clear requirement profile.",
    rating: 5,
    location: "Palghar & Boisar West",
    subtitle: "RERA Channel Partner · Konkan Homes",
  },
  {
    id: "broker-t2",
    image: "/images/avatars/broker-2.png",
    name: "Manish Grover",
    review:
      "Structured appointment tracking across Delhi and Faridabad lets our agency close builder floors and warehouse mandates faster with full documentation.",
    rating: 5,
    location: "Greater Faridabad & South Delhi",
    subtitle: "Verified Broker · NCR Realty Desk",
  },
  {
    id: "broker-t3",
    image: "/images/avatars/broker-3.png",
    name: "Priya D'Souza",
    review:
      "Partnering for coastal villas and co-working spaces in North Goa expanded our corporate tenant pipeline with reliable verification support.",
    rating: 4,
    location: "Panaji & Porvorim, North Goa",
    subtitle: "Property Consultant · Goa Coastal Stays",
  },
];

function RatingStars({ rating }: { rating: number }) {
  return (
    <div
      className="inline-flex items-center gap-1"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i < rating;
        return (
          <Star
            key={i}
            className={`w-4 h-4 ${
              filled
                ? "fill-[#FBBF24] text-[#FBBF24]"
                : "fill-slate-200 text-slate-300"
            }`}
          />
        );
      })}
      <span className="ml-1 text-xs font-bold text-[#10243E]">{rating}.0</span>
    </div>
  );
}

function SlidingTestimonialsGroup({
  eyebrow,
  title,
  description,
  badgeLabel,
  items,
  bgClass = "bg-[#F7F9FC]",
}: {
  eyebrow: string;
  title: string;
  description: string;
  badgeLabel: string;
  items: TestimonialSlideItem[];
  bgClass?: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % items.length);
    }, 6200);
    return () => clearInterval(id);
  }, [items.length]);

  const ordered = items.map(
    (_, offset) => items[(activeIdx + offset) % items.length]
  );

  return (
    <section className={`py-14 border-t border-[#E6ECF5] ${bgClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              <Sparkles className="w-3.5 h-3.5 text-[#D6A84F]" />
              {eyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#10243E]">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-[#5B6B82]">{description}</p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold">
              {badgeLabel}
            </span>
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`Previous ${title}`}
                onClick={() =>
                  setActiveIdx(
                    (prev) => (prev - 1 + items.length) % items.length
                  )
                }
                className="w-9 h-9 rounded-full bg-white border border-[#DCE5F2] hover:border-[#2563EB] flex items-center justify-center text-[#10243E] cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label={`Next ${title}`}
                onClick={() => setActiveIdx((prev) => (prev + 1) % items.length)}
                className="w-9 h-9 rounded-full bg-white border border-[#DCE5F2] hover:border-[#2563EB] flex items-center justify-center text-[#10243E] cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeIdx}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {ordered.map((story, idx) => (
              <div
                key={story.id}
                className={`card-surface p-6 flex flex-col justify-between gap-5 transition-all ${
                  idx === 0
                    ? "ring-2 ring-[#2563EB]/20 border-[#2563EB]/40"
                    : ""
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <RatingStars rating={story.rating} />
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-full">
                      <MapPin className="w-3 h-3" />
                      {story.location}
                    </span>
                  </div>

                  <p className="text-sm text-[#10243E] leading-relaxed">
                    &ldquo;{story.review}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-[#EDF2F7] flex items-center gap-3.5">
                  <img
                    src={story.image}
                    alt={story.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-[#DCE5F2] shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#10243E] truncate">
                      {story.name}
                    </div>
                    <div className="text-xs text-[#5B6B82] truncate">
                      {story.subtitle}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-center gap-2">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`View slide ${idx + 1}`}
              onClick={() => setActiveIdx(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIdx
                  ? "w-7 bg-[#2563EB]"
                  : "w-2 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function OwnerTestimonialsSection() {
  return (
    <SlidingTestimonialsGroup
      eyebrow="Verified Homeowners (Sample Stories)"
      title="Property Owner Testimonials"
      description="How homeowners lease out apartments, shops, and independent floors with privacy protection and verified tenant screening."
      badgeLabel="Owner Feedback · Sample"
      items={OWNER_TESTIMONIALS}
      bgClass="bg-[#F7F9FC]"
    />
  );
}

export function TenantTestimonialsSection() {
  return (
    <SlidingTestimonialsGroup
      eyebrow="Happy Residents & Commercial Lessees"
      title="Tenants Testimonials"
      description="Real-world stories across 1 RK, Chawl, builder floors, and family societies in Boisar, Delhi, Mumbai, and Surat."
      badgeLabel="Tenant Feedback · Sample"
      items={TENANT_TESTIMONIALS}
      bgClass="bg-white"
    />
  );
}

export function BrokerTestimonialsSection() {
  return (
    <SlidingTestimonialsGroup
      eyebrow="RERA Partners & Advisors"
      title="Brokers Testimonials"
      description="Regional brokerages and channel partners scaling verified rental closures with guided operations support."
      badgeLabel="Broker Partner · Sample"
      items={BROKER_TESTIMONIALS}
      bgClass="bg-[#F7F9FC]"
    />
  );
}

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
                  <span className="w-11 h-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-2xl font-extrabold text-[#E2E8F0]">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#10243E]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5B6B82] leading-relaxed">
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#D6A84F]">
            The Flat on Rent Standard
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Built for Trust, Privacy, and Smooth Handovers
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Whether you own a home in Boisar, lease commercial offices in
            Faridabad, or relocate to Mumbai, Delhi, Goa, or Surat, we organize every step.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WHY_CHOOSE_US.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl bg-white/5 border border-white/10 p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-white/10 text-[#D6A84F] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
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

export function SampleTestimonialsSection() {
  return (
    <>
      <OwnerTestimonialsSection />
      <TenantTestimonialsSection />
      <BrokerTestimonialsSection />
    </>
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
              rental workflows across Haryana, Delhi NCR, Maharashtra, Goa, and Gujarat.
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
              <span>Browse Verified Homes</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
