"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  ChevronDown,
  Home,
  LayoutGrid,
  MapPin,
  Menu,
  Sparkles,
  UserPlus,
  X,
  LogIn,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";

const PROPERTY_LINKS = [
  {
    label: "All Properties",
    description: "Explore every verified rental space",
    href: "/properties",
    icon: LayoutGrid,
  },
  {
    label: "Residential Properties",
    description: "1 RK, 1–4 BHK flats, villas & bungalows",
    href: "/properties/residential",
    icon: Home,
  },
  {
    label: "Commercial Properties",
    description: "Offices, shops, showrooms & warehouses",
    href: "/properties/commercial",
    icon: Building2,
  },
  {
    label: "Property Categories",
    description: "Browse all 20 residential & commercial types",
    href: "/categories",
    icon: LayoutGrid,
  },
];

const NAV_LINKS = [
  { label: "Locations", href: "/locations" },
  { label: "Zero Brokerage Offers", href: "/brokerage-free-offers" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Blogs", href: "/blogs" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setIsAuthenticated(Boolean(data?.authenticated));
        }
      })
      .catch(() => {
        if (active) setIsAuthenticated(false);
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  function closeMenus() {
    setMobileOpen(false);
    setDropdownOpen(false);
  }

  const isPropertiesActive =
    pathname.startsWith("/properties") || pathname.startsWith("/categories");

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E6ECF5]">
      {/* Subtle Trust Top Bar */}
      <div className="bg-[#10243E] text-white text-xs py-1.5 px-4 hidden sm:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <p className="text-slate-300 flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#D6A84F]" />
            <span>
              Serving Haryana (Faridabad) · Maharashtra (Mumbai &amp; Palghar) · Goa · Gujarat
              (Surat)
            </span>
          </p>
          <p className="text-slate-300">
            Privacy-First Listings ·{" "}
            <span className="text-[#D6A84F] font-medium">
              Admin-Approved Properties &amp; Guided Visits
            </span>
          </p>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-2 xl:gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-[#10243E] flex items-center justify-center shadow-sm group-hover:bg-[#2563EB] transition-colors">
            <Building2 className="w-4 h-4 text-[#D6A84F] group-hover:text-white transition-colors" />
          </div>
          <div className="leading-tight">
            <span className="block font-bold text-base xl:text-lg text-[#10243E] tracking-tight font-[var(--font-manrope)]">
              Flat on Rent
            </span>
            <span className="hidden xl:block text-[11px] text-[#5B6B82] font-medium">
              Find Your Space. Rent with Confidence.
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              aria-expanded={dropdownOpen}
              className={cn(
                "inline-flex items-center gap-1 px-2 xl:px-2.5 py-2 rounded-xl text-[13px] xl:text-sm font-medium whitespace-nowrap transition-colors",
                isPropertiesActive
                  ? "text-[#2563EB] bg-blue-50/70"
                  : "text-[#10243E] hover:text-[#2563EB] hover:bg-slate-50"
              )}
            >
              <span>Properties</span>
              <ChevronDown
                className={cn("w-4 h-4 transition-transform", dropdownOpen && "rotate-180")}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 mt-2 w-80 bg-white rounded-2xl border border-[#E6ECF5] shadow-xl p-2 z-50">
                {PROPERTY_LINKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenus}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#F7F9FC] transition-colors group"
                    >
                      <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0 group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-[#10243E]">
                          {item.label}
                        </div>
                        <div className="text-xs text-[#5B6B82] mt-0.5">
                          {item.description}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            const isOffer = link.href === "/brokerage-free-offers";
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-2 xl:px-2.5 py-2 rounded-xl text-[13px] xl:text-sm font-medium whitespace-nowrap transition-colors inline-flex items-center gap-1",
                  active
                    ? "text-[#2563EB] bg-blue-50/70"
                    : "text-[#10243E] hover:text-[#2563EB] hover:bg-slate-50"
                )}
              >
                {isOffer && <Sparkles className="w-3.5 h-3.5 text-[#D6A84F]" />}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-3 xl:px-4 py-2 rounded-xl text-xs xl:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] shadow-sm transition-colors whitespace-nowrap"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold text-[#10243E] border border-[#D9E2EF] hover:border-red-300 hover:text-red-700 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-[#10243E] border border-[#D9E2EF] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] shadow-sm transition-colors whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                <span>Sign Up</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="lg:hidden p-2 rounded-xl border border-[#E6ECF5] text-[#10243E] hover:bg-slate-50"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E6ECF5] bg-white px-4 py-4 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="space-y-1">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
              Properties
            </p>
            {PROPERTY_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#10243E] hover:bg-[#F7F9FC]"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="border-t border-[#E6ECF5] pt-3 space-y-1">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
              Explore
            </p>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenus}
                className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#10243E] hover:bg-[#F7F9FC]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="border-t border-[#E6ECF5] pt-4 grid grid-cols-2 gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={closeMenus}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-sm font-semibold bg-[#2563EB] text-white"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <form action="/auth/signout" method="post" className="w-full">
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-sm font-semibold border border-[#D9E2EF] text-[#10243E] cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-sm font-semibold border border-[#D9E2EF] text-[#10243E]"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </Link>
                <Link
                  href="/signup"
                  onClick={closeMenus}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-sm font-semibold bg-[#2563EB] text-white"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Sign Up</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
