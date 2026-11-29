import Link from "next/link";
import { Building2, Mail, MapPin, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#10243E] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="block text-lg font-bold text-white font-[var(--font-manrope)]">
                  Flat on Rent
                </span>
                <span className="block text-xs text-[#D6A84F]">
                  Find Your Space. Rent with Confidence.
                </span>
              </div>
            </Link>
            <p className="text-sm text-slate-300/90 leading-relaxed max-w-md">
              A structured, privacy-first Indian rental marketplace connecting property owners,
              tenants, brokers, and guided field operations across residential and commercial
              spaces.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs bg-white/10 text-white px-3 py-1.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-[#16A36A]" />
                Verified Listings &amp; Guided Visits
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs bg-white/10 text-white px-3 py-1.5 rounded-full">
                <MapPin className="w-3.5 h-3.5 text-[#D6A84F]" />
                6 Initial Indian Hubs
              </span>
            </div>
          </div>

          {/* Marketplace */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/properties" className="hover:text-white transition-colors">
                  All Properties
                </Link>
              </li>
              <li>
                <Link href="/properties/residential" className="hover:text-white transition-colors">
                  Residential Properties
                </Link>
              </li>
              <li>
                <Link href="/properties/commercial" className="hover:text-white transition-colors">
                  Commercial Properties
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-white transition-colors">
                  Property Categories
                </Link>
              </li>
              <li>
                <Link href="/brokerage-free-offers" className="hover:text-white transition-colors">
                  Brokerage-Free Offers
                </Link>
              </li>
            </ul>
          </div>

          {/* Locations & Guides */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Service Regions
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/locations/faridabad" className="hover:text-white transition-colors">
                  Faridabad, Haryana
                </Link>
              </li>
              <li>
                <Link href="/locations/mumbai" className="hover:text-white transition-colors">
                  Mumbai, Maharashtra
                </Link>
              </li>
              <li>
                <Link
                  href="/locations/palghar-district"
                  className="hover:text-white transition-colors"
                >
                  Boisar &amp; Palghar District
                </Link>
              </li>
              <li>
                <Link href="/locations/north-goa" className="hover:text-white transition-colors">
                  North Goa &amp; South Goa
                </Link>
              </li>
              <li>
                <Link href="/locations/surat" className="hover:text-white transition-colors">
                  Surat, Gujarat
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Company &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/blogs" className="hover:text-white transition-colors">
                  Rental Blogs
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-white transition-colors">
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Demo Notice */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="space-y-1">
            <p>© {new Date().getFullYear()} Flat on Rent. All rights reserved.</p>
            <p className="text-slate-400/90">
              Demonstration Notice: Seeded sample listings and stories marked as demo records
              are illustrative examples alongside user-submitted listings.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#D6A84F]" />
              <span>support@flatonrent.demo</span>
            </Link>
            <Link href="/login" className="hover:text-white transition-colors">
              Partner Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
