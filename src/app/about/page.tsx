import type { Metadata } from "next";
import Link from "next/link";
import { Building2, CheckCircle2, Lock, MapPin, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Flat on Rent's mission to bring verified listings, owner privacy, and operational clarity to Indian residential and commercial rentals.",
};

export default function AboutPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Our Mission & Governance"
        title="About Flat on Rent"
        subtitle="Building India's trusted, operations-assisted rental property marketplace — Find Your Space. Rent with Confidence."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#10243E]">
                Replacing Rental Uncertainty with Structured Verification &amp; Care
              </h2>
              <p className="text-sm sm:text-base text-[#5B6B82] leading-relaxed">
                Across fast-growing industrial corridors like Boisar and Palghar,
                metro hubs like Mumbai and Faridabad, coastal belts in Goa, and
                commercial centers like Surat, renting a home or workspace often
                involves unverified ads, unsolicited phone calls, and unclear
                paperwork.
              </p>
              <p className="text-sm sm:text-base text-[#5B6B82] leading-relaxed">
                Flat on Rent solves this by pairing a clean, modern digital
                discovery experience with dedicated field operations, role-based
                dashboards, strict privacy masking, and transparent written terms
                at every milestone.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  "Strict moderation before any listing goes live",
                  "Masked public contacts & private KYC vaults",
                  "Dedicated field agents for verified site visits",
                  "Honest matching without fabricated listings",
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-start gap-2.5 text-sm font-medium text-[#10243E]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="card-surface overflow-hidden">
                <img
                  src="/images/prop-commercial-office.jpg"
                  alt="Flat on Rent operations and advisory hub"
                  className="w-full aspect-[16/10] object-cover"
                />
                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                    <Building2 className="w-4 h-4" />
                    6 Initial Indian Markets
                  </div>
                  <p className="text-sm text-[#5B6B82] leading-relaxed">
                    Operating across Faridabad, Mumbai, Palghar District (Boisar),
                    North Goa, South Goa, and Surat with modular database-driven
                    expansion ready for new states.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card-surface p-6 space-y-3">
              <Lock className="w-6 h-6 text-[#2563EB]" />
              <h3 className="text-lg font-bold text-[#10243E]">Privacy by Design</h3>
              <p className="text-sm text-[#5B6B82] leading-relaxed">
                Identity proofs, ownership records, and private addresses stay inside
                access-controlled storage buckets and are never exposed on public URLs.
              </p>
            </div>
            <div className="card-surface p-6 space-y-3">
              <ShieldCheck className="w-6 h-6 text-[#16A36A]" />
              <h3 className="text-lg font-bold text-[#10243E]">Compliance Focus</h3>
              <p className="text-sm text-[#5B6B82] leading-relaxed">
                Every deal maintains written terms, immutable financial receipts, and
                explicit legal disclaimers aligned with Indian state rental norms.
              </p>
            </div>
            <div className="card-surface p-6 space-y-3">
              <MapPin className="w-6 h-6 text-[#D6A84F]" />
              <h3 className="text-lg font-bold text-[#10243E]">Local Accountability</h3>
              <p className="text-sm text-[#5B6B82] leading-relaxed">
                Regional operations coordinators and field agents keep visits,
                negotiations, and key handovers timely and well-documented.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/properties"
              className="px-6 py-3 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors"
            >
              Browse Verified Properties
            </Link>
            <Link
              href="/contact"
              className="px-6 py-3 rounded-xl border border-[#DCE5F2] bg-white text-[#10243E] text-sm font-semibold hover:border-[#2563EB] transition-colors"
            >
              Contact Operations Desk
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
