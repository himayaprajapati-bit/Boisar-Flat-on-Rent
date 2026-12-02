"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { PropertySearchBar } from "@/components/property/PropertySearchBar";
import { TaxonomyCategory, TaxonomyLocation } from "@/lib/data/taxonomies";

const HERO_SLIDES = [
  {
    src: "/images/hero-luxury-flat.jpg",
    alt: "Sunlit luxury modern apartment living room overlooking Indian city skyline",
    caption: "Verified Urban Residences · Mumbai & Palghar",
  },
  {
    src: "/images/hero-villa-pool.jpg",
    alt: "Twilight residential apartment towers with swimming pool courtyard",
    caption: "Gated Society Living · Boisar, Faridabad & NCR",
  },
  {
    src: "/images/hero-modern-apartment.jpg",
    alt: "Contemporary warm wood apartment interior with panoramic balcony view",
    caption: "Turnkey 1 RK, Chawl, 1–4 BHK & Builder Floors",
  },
  {
    src: "/images/hero-city-skyline.jpg",
    alt: "Aerial daytime view of planned modern residential township and boulevard",
    caption: "Active Rental Corridors · Delhi, Mumbai, Goa & Surat",
  },
];

export function HeroSection({
  locations,
  categories,
}: {
  locations: TaxonomyLocation[];
  categories: TaxonomyCategory[];
}) {
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIndex];

  return (
    <section className="relative bg-[#10243E] text-white overflow-hidden">
      {/* Animated Multi-Image Background Slideshow with Lighter Transparent Overlay */}
      <div className="absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.img
            key={currentSlide.src}
            src={currentSlide.src}
            alt={currentSlide.alt}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 0.72, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>
        {/* Reduced dark blue gradient opacity so background photography stands out clearly */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#10243E]/48 via-[#10243E]/36 to-[#10243E]/68" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#10243E]/62 via-[#10243E]/25 to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 sm:pt-16 sm:pb-18 lg:pt-20 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-8 space-y-5"
          >
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#10243E]/65 backdrop-blur-md border border-white/25 text-xs font-semibold text-[#FDE68A] shadow-sm">
              <ShieldCheck className="w-4 h-4 text-[#34D399]" />
              <span>Verified Properties · Guided Field Visits · Privacy Protected</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-white drop-shadow-[0_2px_14px_rgba(10,20,38,0.55)]">
              Find Your Space.{" "}
              <span className="text-[#FBBF24]">Rent with Confidence.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-100 max-w-2xl leading-relaxed drop-shadow-[0_1px_10px_rgba(10,20,38,0.6)]">
              Flat on Rent is India&apos;s curated residential and commercial rental
              marketplace. Explore verified apartments, independent floors, villas,
              and workspaces across Palghar, Boisar, Mumbai, Delhi, Faridabad, Goa,
              and Surat.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm text-white/95 font-medium">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10243E]/45 backdrop-blur-sm border border-white/15">
                <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                Admin-Approved Listings Only
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10243E]/45 backdrop-blur-sm border border-white/15">
                <Lock className="w-4 h-4 text-[#FBBF24]" />
                Owner Privacy &amp; Masked Contact
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10243E]/45 backdrop-blur-sm border border-white/15">
                <MapPin className="w-4 h-4 text-[#60A5FA]" />
                7+ Active Hubs · 70+ Localities
              </span>
            </div>

            {/* Slideshow Controls Bar */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center gap-1.5 bg-[#10243E]/60 backdrop-blur-md border border-white/20 rounded-full px-2.5 py-1.5">
                <button
                  type="button"
                  aria-label="Previous hero background"
                  onClick={() =>
                    setSlideIndex(
                      (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
                    )
                  }
                  className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-1.5 px-1">
                  {HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.src}
                      type="button"
                      aria-label={`Hero slide ${idx + 1}`}
                      onClick={() => setSlideIndex(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === slideIndex
                          ? "w-6 bg-[#FBBF24]"
                          : "w-2 bg-white/45 hover:bg-white/80"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Next hero background"
                  onClick={() =>
                    setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)
                  }
                  className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="text-xs font-medium text-white/90 bg-[#10243E]/55 backdrop-blur-sm px-3 py-1 rounded-full border border-white/15">
                {currentSlide.caption}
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
            <div className="bg-[#10243E]/65 backdrop-blur-md border border-white/25 rounded-2xl p-6 space-y-4 shadow-xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
                For Owners, Tenants &amp; Brokers
              </p>
              <h2 className="text-xl font-bold text-white leading-snug">
                Managed Rental Coordination from Discovery to Handover
              </h2>
              <p className="text-xs text-slate-200 leading-relaxed">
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
                  className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold border border-white/25 transition-colors"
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
