"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Lock, MapPin, ShieldCheck } from "lucide-react";
import { PropertySearchBar } from "@/components/property/PropertySearchBar";
import { TaxonomyCategory, TaxonomyLocation } from "@/lib/data/taxonomies";

export function HeroSection({
  locations,
  categories,
}: {
  locations: TaxonomyLocation[];
  categories: TaxonomyCategory[];
}) {
  return (
    <section className="relative bg-[#10243E] text-white overflow-hidden">
      {/* Background Photographic Layer with Clean Contrast Overlay */}
      <div className="absolute inset-0">
        <img
          src="/images/hero-luxury-flat.jpg"
          alt="Luxury modern rental living room in India"
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#10243E]/85 via-[#10243E]/80 to-[#10243E]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-8 space-y-5"
          >
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#D6A84F]">
              <ShieldCheck className="w-4 h-4 text-[#16A36A]" />
              <span>Verified Properties · Guided Field Visits · Privacy Protected</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-white">
              Find Your Space.{" "}
              <span className="text-[#D6A84F]">Rent with Confidence.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              Flat on Rent is India&apos;s curated residential and commercial rental
              marketplace. Explore verified apartments, independent floors, villas,
              and workspaces across Palghar, Boisar, Mumbai, Faridabad, Goa, and Surat.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A36A]" />
                Admin-Approved Listings Only
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-[#D6A84F]" />
                Owner Privacy &amp; Masked Contact
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#2563EB]" />
                6 Initial Hubs · 65+ Localities
              </span>
            </div>
          </motion.div>

          {/* Right Quick Actions Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 hidden lg:block"
          >
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D6A84F]">
                For Owners, Tenants &amp; Brokers
              </p>
              <h2 className="text-xl font-bold text-white leading-snug">
                Managed Rental Coordination from Discovery to Handover
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Submit your property or rental requirement. Our operations desk
                handles verification, site visits, written terms, and official
                receipts.
              </p>
              <div className="grid grid-cols-1 gap-2.5 pt-1">
                <Link
                  href="/signup?role=owner"
                  className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                >
                  <span>List Your Property</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/signup?role=tenant"
                  className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold border border-white/15 transition-colors"
                >
                  <span>Register Tenant Requirement</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Hero Property Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 sm:mt-10"
        >
          <PropertySearchBar locations={locations} categories={categories} />
        </motion.div>
      </div>
    </section>
  );
}
