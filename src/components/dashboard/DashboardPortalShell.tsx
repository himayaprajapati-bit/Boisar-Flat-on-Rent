"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Building2,
  LogOut,
  MapPin,
  Menu,
  Search,
  Sparkles,
  X,
} from "lucide-react";

export type PortalTheme = "ocean" | "emerald" | "purple" | "teal" | "navy";

export interface PortalNavItem {
  id: string;
  label: string;
  icon: typeof Building2;
  badge?: number | string;
  href?: string;
}

const THEME_CONFIG: Record<
  PortalTheme,
  {
    sidebarBg: string;
    activePill: string;
    accentText: string;
    bannerAccentBg: string;
    promoGradient: string;
    portalSubtitle: string;
  }
> = {
  ocean: {
    sidebarBg: "bg-[#0D1E3A]",
    activePill: "bg-[#2563EB] text-white shadow-sm",
    accentText: "text-[#60A5FA]",
    bannerAccentBg: "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]",
    promoGradient: "from-[#172554] to-[#2563EB]",
    portalSubtitle: "Tenant Portal · Ocean Blue",
  },
  emerald: {
    sidebarBg: "bg-[#0A2E2B]",
    activePill: "bg-[#10B981] text-white shadow-sm",
    accentText: "text-[#34D399]",
    bannerAccentBg: "bg-gradient-to-r from-[#059669] to-[#10B981]",
    promoGradient: "from-[#064E3B] to-[#059669]",
    portalSubtitle: "Owner Portal · Emerald Green",
  },
  purple: {
    sidebarBg: "bg-[#1A103D]",
    activePill: "bg-[#7C3AED] text-white shadow-sm",
    accentText: "text-[#C084FC]",
    bannerAccentBg: "bg-gradient-to-r from-[#6D28D9] to-[#7C3AED]",
    promoGradient: "from-[#3B0764] to-[#6D28D9]",
    portalSubtitle: "Agent / Broker Portal · Royal Purple",
  },
  teal: {
    sidebarBg: "bg-[#0B3B3C]",
    activePill: "bg-[#14B8A6] text-white shadow-sm",
    accentText: "text-[#5EEAD4]",
    bannerAccentBg: "bg-gradient-to-r from-[#0F766E] to-[#14B8A6]",
    promoGradient: "from-[#134E4A] to-[#0F766E]",
    portalSubtitle: "Regional Admin Portal · Teal",
  },
  navy: {
    sidebarBg: "bg-[#101B33]",
    activePill: "bg-[#FBBF24] text-[#101B33] font-bold shadow-sm",
    accentText: "text-[#FBBF24]",
    bannerAccentBg: "bg-gradient-to-r from-[#101B33] to-[#4169E1]",
    promoGradient: "from-[#101B33] to-[#1E3A8A]",
    portalSubtitle: "Super Admin Control Centre",
  },
};

export function DashboardPortalShell({
  theme,
  fullName,
  roleLabel,
  avatarUrl,
  fallbackAvatar,
  regionLabel = "Palghar & Pan-India",
  greetingTitle,
  greetingSubtitle,
  promoTitle,
  promoCtaLabel,
  promoCtaTab,
  promoCtaHref,
  promoBannerImage = "/images/hero-modern-apartment.jpg",
  bannerBgImage = "/images/hero-city-skyline.jpg",
  navItems,
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search properties, applications, enquiries...",
  notificationCount = 0,
  onNotificationsClick,
  onProfileClick,
  bottomTrustItems,
  children,
}: {
  theme: PortalTheme;
  fullName: string;
  roleLabel: string;
  avatarUrl?: string | null;
  fallbackAvatar: string;
  regionLabel?: string;
  greetingTitle: string;
  greetingSubtitle: string;
  promoTitle: string;
  promoCtaLabel: string;
  promoCtaTab?: string;
  promoCtaHref?: string;
  promoBannerImage?: string;
  bannerBgImage?: string;
  navItems: PortalNavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchPlaceholder?: string;
  notificationCount?: number;
  onNotificationsClick?: () => void;
  onProfileClick?: () => void;
  bottomTrustItems?: string[];
  children: React.ReactNode;
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const cfg = THEME_CONFIG[theme];

  return (
    <div className="min-h-[calc(100vh-70px)] bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* LEFT ROLE-THEMED SIDEBAR */}
      <aside
        className={`${cfg.sidebarBg} text-white w-full lg:w-64 shrink-0 border-r border-white/10 flex flex-col justify-between`}
      >
        <div>
          {/* Sidebar Brand + Mobile Toggle */}
          <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <Building2 className={`w-5 h-5 ${cfg.accentText}`} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-white leading-tight truncate">
                  Flat-on-Rent
                </div>
                <div className={`text-[10px] font-semibold truncate ${cfg.accentText}`}>
                  {cfg.portalSubtitle}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg bg-white/10 text-white cursor-pointer"
              aria-label="Toggle dashboard sidebar"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

          {/* Profile Compact Strip inside Sidebar */}
          <div className="px-4 py-3 border-b border-white/10 flex items-center gap-3">
            <img
              src={avatarUrl || fallbackAvatar}
              alt={fullName}
              className="w-9 h-9 rounded-full object-cover border border-white/25 shrink-0 bg-white"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate">{fullName}</div>
              <div className="text-[10px] text-slate-300 truncate">{roleLabel}</div>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav
            className={`p-3 space-y-1 ${
              mobileNavOpen ? "block" : "hidden lg:block"
            }`}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              if (item.href) {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition-all"
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                  </Link>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onTabChange(item.id);
                    setMobileNavOpen(false);
                    if (typeof window !== "undefined" && window.scrollY > 140) {
                      window.scrollTo({ top: 80, behavior: "smooth" });
                    }
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? cfg.activePill
                      : "text-slate-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && Number(item.badge) > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#EF4444] text-white text-[10px] font-bold shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Promo & Logout */}
        <div
          className={`p-3.5 space-y-3 border-t border-white/10 ${
            mobileNavOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${cfg.promoGradient} border border-white/15 p-3.5 space-y-2.5`}
          >
            <img
              src={promoBannerImage}
              alt="Portal spotlight"
              className="w-full h-16 rounded-xl object-cover border border-white/20"
            />
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#FDE68A]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="leading-snug">{promoTitle}</span>
            </div>
            {promoCtaHref ? (
              <Link
                href={promoCtaHref}
                className="block w-full py-1.5 px-3 rounded-lg bg-white text-[#10243E] text-center text-[11px] font-bold hover:bg-slate-100 transition-colors"
              >
                {promoCtaLabel}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => promoCtaTab && onTabChange(promoCtaTab)}
                className="block w-full py-1.5 px-3 rounded-lg bg-white text-[#10243E] text-center text-[11px] font-bold hover:bg-slate-100 transition-colors cursor-pointer"
              >
                {promoCtaLabel}
              </button>
            )}
          </div>

          <div className="px-1 text-[10px] text-slate-300 leading-relaxed">
            Need Help? +91 98765 43210 · support@flat-on-rent.local
          </div>

          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </form>
        </div>
      </aside>

      {/* RIGHT MAIN PORTAL CANVAS */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 space-y-5">
        {/* Top White Search & User Utility Bar */}
        <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50 text-xs outline-none focus:border-[#4169E1] focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-semibold text-[#10243E]">
              <MapPin className="w-3.5 h-3.5 text-[#4169E1]" />
              {regionLabel}
            </span>

            {onNotificationsClick && (
              <button
                type="button"
                onClick={onNotificationsClick}
                aria-label="Open notifications"
                className="relative p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white text-[#10243E] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#EF4444] text-white text-[9px] font-bold flex items-center justify-center">
                    {notificationCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onProfileClick}
              className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white cursor-pointer"
            >
              <img
                src={avatarUrl || fallbackAvatar}
                alt={fullName}
                className="w-7 h-7 rounded-full object-cover"
              />
              <div className="text-left hidden sm:block">
                <div className="text-[11px] font-bold text-[#10243E] leading-tight">
                  {fullName}
                </div>
                <div className="text-[9px] text-slate-500">{roleLabel}</div>
              </div>
            </button>
          </div>
        </div>

        {/* Full-Width Architectural Skyline Welcome Banner matching Reference Screenshots */}
        <div className="relative rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
          <img
            src={bannerBgImage}
            alt="City skyline welcome banner"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/15" />

          <div className="relative z-10 px-5 py-5 sm:px-7 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="max-w-xl">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#101B33] tracking-tight">
                {greetingTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-700 font-medium mt-1">
                {greetingSubtitle}
              </p>
            </div>

            <div
              className={`rounded-2xl ${cfg.bannerAccentBg} text-white px-5 py-3.5 shadow-lg border border-white/25 flex items-center gap-4 shrink-0`}
            >
              <div className="text-right space-y-1">
                <div className="text-xs sm:text-sm font-extrabold leading-snug">
                  {promoTitle}
                </div>
                {promoCtaHref ? (
                  <Link
                    href={promoCtaHref}
                    className="inline-block px-3 py-1 rounded-lg bg-white text-[#101B33] text-[11px] font-bold hover:bg-slate-100 transition-colors"
                  >
                    {promoCtaLabel}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => promoCtaTab && onTabChange(promoCtaTab)}
                    className="inline-block px-3 py-1 rounded-lg bg-white text-[#101B33] text-[11px] font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {promoCtaLabel}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {children}

        {bottomTrustItems && bottomTrustItems.length > 0 && (
          <footer className="rounded-2xl bg-white border border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-600 shadow-sm">
            {bottomTrustItems.map((t) => (
              <span key={t} className="font-semibold">
                • {t}
              </span>
            ))}
          </footer>
        )}
      </main>
    </div>
  );
}
