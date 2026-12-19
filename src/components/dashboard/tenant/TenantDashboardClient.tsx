"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Bell,
  Bookmark,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Edit3,
  FileText,
  IndianRupee,
  LifeBuoy,
  MapPin,
  Megaphone,
  MessageSquare,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  User,
  Users,
  Wrench,
} from "lucide-react";
import {
  TaxonomyAmenity,
  TaxonomyCategory,
  TaxonomyLocation,
} from "@/lib/data/taxonomies";
import {
  TenantProfileForm,
  TenantProfileInitialData,
} from "./TenantProfileForm";
import {
  SavedRequirementItem,
  TenantRequirementWizard,
} from "./TenantRequirementWizard";
import { DashboardProfileShowcase } from "@/components/dashboard/DashboardProfileShowcase";
import { DashboardWorkspaceFrame } from "@/components/dashboard/DashboardWorkspaceFrame";
import {
  DashboardPortalShell,
  PortalNavItem,
} from "@/components/dashboard/DashboardPortalShell";
import { AdBannerSlot } from "@/components/ads/AdBannerSlot";
import { AdvertisementItem, DashboardAdOrientation } from "@/lib/data/ad-helpers";
import { formatDateIN, formatINR } from "@/lib/utils";

type TenantTab =
  | "overview"
  | "profile"
  | "requirements"
  | "matches"
  | "saved"
  | "enquiries"
  | "messages"
  | "deals"
  | "brokerage"
  | "maintenance"
  | "contacts"
  | "documents"
  | "reviews"
  | "ads"
  | "notifications";

export interface TenantDashboardData {
  fullName: string;
  email: string;
  avatarUrl: string | null;
  dashboardAds: AdvertisementItem[];
  dashboardAdOrientation: DashboardAdOrientation;
  dbConnected: boolean;
  initialProfile: TenantProfileInitialData;
  locations: TaxonomyLocation[];
  categories: TaxonomyCategory[];
  amenities: TaxonomyAmenity[];
  requirements: SavedRequirementItem[];
  matches: {
    id: string;
    score: number;
    propertyCode: string;
    propertySlug: string;
    title: string;
    displayLocality: string;
    monthlyRent: number;
  }[];
  savedProperties: {
    id: string;
    propertyCode: string;
    propertySlug: string;
    title: string;
    displayLocality: string;
    monthlyRent: number;
  }[];
  enquiries: {
    id: string;
    enquiryCode: string;
    propertyTitle: string;
    status: string;
    preferredVisitDate: string | null;
  }[];
  deals: {
    id: string;
    dealCode: string;
    propertyTitle: string;
    status: string;
    agreedRent: number | null;
  }[];
  brokerageEntries: {
    id: string;
    dealCode: string;
    originalAmount: number;
    discountAmount: number;
    waiverAmount: number;
    finalPayable: number;
    amountReceived: number;
    collectionStatus: string;
  }[];
  notifications: {
    id: string;
    title: string;
    body: string;
    createdAt: string;
  }[];
}

export function TenantDashboardClient({ data }: { data: TenantDashboardData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TenantTab>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [showWizard, setShowWizard] = useState(data.requirements.length === 0);
  const [editingReq, setEditingReq] = useState<SavedRequirementItem | null>(null);
  const [supportSubject, setSupportSubject] = useState("");
  const [supportDesc, setSupportDesc] = useState("");
  const [supportMsg, setSupportMsg] = useState<string | null>(null);
  const [matchingBusy, setMatchingBusy] = useState(false);
  const [matchStatusMsg, setMatchStatusMsg] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewSaved, setReviewSaved] = useState(false);
  const [tenantReply, setTenantReply] = useState("");
  const [tenantMessages, setTenantMessages] = useState<
    { id: string; sender: string; text: string; time: string }[]
  >([
    {
      id: "m-1",
      sender: "Flat-on-Rent Operations Desk",
      text: "Welcome! Your privacy-masked enquiries and scheduled visit confirmations appear in this thread.",
      time: "Today",
    },
  ]);

  const navItems: PortalNavItem[] = [
    { id: "overview", label: "Dashboard", icon: ClipboardList },
    { id: "browse_external", label: "Find Rental Property", icon: Search, href: "/properties" },
    { id: "saved", label: "My Shortlist", icon: Bookmark, badge: data.savedProperties.length },
    { id: "requirements", label: "My Applications", icon: FileText, badge: data.requirements.length },
    { id: "matches", label: "Matched Properties", icon: Sparkles, badge: data.matches.length },
    { id: "enquiries", label: "Site Visit Management", icon: Calendar, badge: data.enquiries.length },
    { id: "messages", label: "Messages & Enquiries", icon: MessageSquare, badge: tenantMessages.length },
    { id: "deals", label: "Rental Agreement", icon: CheckCircle2, badge: data.deals.length },
    { id: "brokerage", label: "Rent & Payments", icon: IndianRupee },
    { id: "maintenance", label: "Maintenance & Complaints", icon: Wrench },
    { id: "contacts", label: "Owner / Agent Details", icon: Users },
    { id: "documents", label: "My Documents", icon: ShieldCheck },
    { id: "reviews", label: "Reviews & Feedback", icon: Star },
    { id: "ads", label: "Advertisements", icon: Megaphone },
    { id: "notifications", label: "Help & Support", icon: LifeBuoy, badge: data.notifications.length },
    { id: "profile", label: "My Profile & Settings", icon: Settings },
  ];

  async function runMatchingForAll() {
    if (data.requirements.length === 0) return;
    setMatchingBusy(true);
    setMatchStatusMsg(null);
    let total = 0;
    try {
      for (const req of data.requirements) {
        const res = await fetch("/api/matching/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requirementId: req.id }),
        });
        const json = await res.json();
        if (res.ok) total += Number(json.matchCount || 0);
      }
      setMatchStatusMsg(
        total > 0
          ? `Matching complete: found ${total} genuine property matches.`
          : "No qualifying properties match yet — your waitlist remains active."
      );
      router.refresh();
    } finally {
      setMatchingBusy(false);
    }
  }

  async function deleteRequirement(id: string) {
    const res = await fetch(`/api/tenant/requirements?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.refresh();
    }
  }

  async function submitSupport(e: React.FormEvent) {
    e.preventDefault();
    setSupportMsg(null);
    if (supportSubject.trim().length < 3 || supportDesc.trim().length < 10) {
      setSupportMsg("Enter subject and detailed maintenance/support note.");
      return;
    }
    const res = await fetch("/api/support/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject: supportSubject, description: supportDesc }),
    });
    const json = await res.json();
    if (!res.ok) {
      setSupportMsg(json.error || "Unable to submit ticket.");
      return;
    }
    setSupportMsg(`Support ticket ${json.ticketCode} submitted.`);
    setSupportSubject("");
    setSupportDesc("");
    router.refresh();
  }

  const q = searchQuery.trim().toLowerCase();
  const filteredMatches = data.matches.filter(
    (m) =>
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.displayLocality.toLowerCase().includes(q)
  );
  const filteredSaved = data.savedProperties.filter(
    (s) =>
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.displayLocality.toLowerCase().includes(q)
  );

  const totalPayable = data.brokerageEntries.reduce(
    (s, b) => s + b.finalPayable,
    0
  );
  const paymentChartData = [
    { month: "Jul", Amount: 14000 },
    { month: "Aug", Amount: 14500 },
    { month: "Sep", Amount: 15000 },
    { month: "Oct", Amount: 15000 },
    { month: "Nov", Amount: 15000 },
    { month: "Dec", Amount: totalPayable > 0 ? totalPayable : 15000 },
  ];

  const appSteps = [
    { label: "Requirement / Application Submitted", done: data.requirements.length > 0 || data.enquiries.length > 0 },
    { label: "Profile & KYC Verified", done: Boolean(data.initialProfile.mobile) },
    { label: "Matching & Shortlist Review", done: data.matches.length > 0 || data.savedProperties.length > 0 },
    { label: "Property Site Visit", done: data.enquiries.length > 0 },
    { label: "Final Lease Agreement", done: data.deals.length > 0 },
  ];

  return (
    <DashboardPortalShell
      theme="ocean"
      fullName={data.fullName}
      roleLabel="Verified Tenant"
      avatarUrl={data.avatarUrl}
      fallbackAvatar="/images/avatars/tenant-1.png"
      greetingTitle={`Welcome Back, ${data.fullName}!`}
      greetingSubtitle="Find your perfect verified home, schedule visits, and track applications seamlessly."
      promoTitle="Your Dream Home Is a Click Away"
      promoCtaLabel="Browse Homes →"
      promoCtaHref="/properties"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as TenantTab)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search matched properties, localities, enquiries..."
      notificationCount={data.notifications.length}
      onNotificationsClick={() => setActiveTab("notifications")}
      onProfileClick={() => setActiveTab("profile")}
      bottomTrustItems={[
        "Your privacy & contact details are protected",
        "24/7 Operations Visit Coordination",
        "Verified Properties Across 7+ Hubs",
      ]}
    >
      {!data.dbConnected && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          Local tenant store could not be loaded cleanly. Refresh to retry.
        </div>
      )}

      <DashboardWorkspaceFrame
        ads={data.dashboardAds}
        orientation={data.dashboardAdOrientation}
      >
        {/* OVERVIEW DASHBOARD MATCHING OCEAN BLUE REFERENCE */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    Saved Properties
                  </div>
                  <div className="text-2xl font-extrabold text-[#10243E] mt-1">
                    {data.savedProperties.length}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("saved")}
                    className="text-[11px] font-bold text-[#2563EB] mt-1 cursor-pointer"
                  >
                    View All →
                  </button>
                </div>
                <span className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                  <Bookmark className="w-5 h-5" />
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    Saved Requirements
                  </div>
                  <div className="text-2xl font-extrabold text-[#10243E] mt-1">
                    {data.requirements.length}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("requirements")}
                    className="text-[11px] font-bold text-[#10B981] mt-1 cursor-pointer"
                  >
                    Manage →
                  </button>
                </div>
                <span className="w-10 h-10 rounded-xl bg-emerald-50 text-[#10B981] flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    Upcoming Visits
                  </div>
                  <div className="text-2xl font-extrabold text-[#10243E] mt-1">
                    {data.enquiries.length}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("enquiries")}
                    className="text-[11px] font-bold text-[#F59E0B] mt-1 cursor-pointer"
                  >
                    View Schedule →
                  </button>
                </div>
                <span className="w-10 h-10 rounded-xl bg-amber-50 text-[#F59E0B] flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    Payable Balance
                  </div>
                  <div className="text-2xl font-extrabold text-[#10243E] mt-1">
                    {formatINR(totalPayable)}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("brokerage")}
                    className="text-[11px] font-bold text-purple-600 mt-1 cursor-pointer"
                  >
                    View Ledger →
                  </button>
                </div>
                <span className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <IndianRupee className="w-5 h-5" />
                </span>
              </div>
            </div>

            {/* Recommended Properties + Application Status + Notifications Row */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              {/* Left 8 Cols: Matched/Recommended Properties & Quick Actions */}
              <div className="xl:col-span-8 space-y-5">
                <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#10243E]">
                      Recommended &amp; Shortlisted Homes
                    </h2>
                    <Link
                      href="/properties"
                      className="text-xs font-semibold text-[#2563EB] hover:underline"
                    >
                      View All Properties →
                    </Link>
                  </div>

                  {filteredMatches.length === 0 && filteredSaved.length === 0 ? (
                    <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
                      <p className="text-xs sm:text-sm font-semibold text-[#10243E]">
                        Save a requirement or bookmark properties to populate your shortlist.
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab("requirements");
                            setShowWizard(true);
                          }}
                          className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                        >
                          Post Rental Requirement
                        </button>
                        <Link
                          href="/properties"
                          className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#10243E]"
                        >
                          Browse Verified Homes
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[...filteredMatches, ...filteredSaved]
                        .slice(0, 3)
                        .map((item, idx) => (
                          <div
                            key={item.id}
                            className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50/40 flex flex-col justify-between"
                          >
                            <div className="relative h-28 bg-slate-200">
                              <img
                                src={
                                  idx === 0
                                    ? "/images/prop-2bhk-family.jpg"
                                    : idx === 1
                                    ? "/images/prop-goa-villa.jpg"
                                    : "/images/prop-1bhk-modern.jpg"
                                }
                                alt={item.title}
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#10B981] text-white text-[10px] font-bold">
                                Verified
                              </span>
                            </div>
                            <div className="p-3.5 space-y-2">
                              <h3 className="text-xs font-bold text-[#10243E] line-clamp-1">
                                {item.title}
                              </h3>
                              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#2563EB]" />
                                <span className="truncate">{item.displayLocality}</span>
                              </div>
                              <div className="text-sm font-extrabold text-[#10243E]">
                                {formatINR(item.monthlyRent)}
                                <span className="text-[10px] font-normal text-slate-500">
                                  /month
                                </span>
                              </div>
                              <Link
                                href={`/properties/${item.propertySlug}`}
                                className="block w-full py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-center text-[11px] font-semibold"
                              >
                                View Details →
                              </Link>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Quick Actions Grid + Payment Summary BarChart */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                    <h3 className="text-sm font-bold text-[#10243E]">Quick Actions</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px]">
                      {[
                        { label: "Search Homes", icon: Search, href: "/properties", bg: "bg-blue-50 text-[#2563EB]" },
                        { label: "My Shortlist", icon: Bookmark, tab: "saved" as const, bg: "bg-rose-50 text-rose-600" },
                        { label: "Requirements", icon: FileText, tab: "requirements" as const, bg: "bg-amber-50 text-amber-700" },
                        { label: "Site Visits", icon: Calendar, tab: "enquiries" as const, bg: "bg-indigo-50 text-indigo-600" },
                        { label: "Statements", icon: IndianRupee, tab: "brokerage" as const, bg: "bg-emerald-50 text-emerald-700" },
                        { label: "Raise Issue", icon: Wrench, tab: "maintenance" as const, bg: "bg-pink-50 text-pink-700" },
                        { label: "Upload Docs", icon: ShieldCheck, tab: "documents" as const, bg: "bg-cyan-50 text-cyan-700" },
                        { label: "My Profile", icon: User, tab: "profile" as const, bg: "bg-slate-100 text-[#10243E]" },
                      ].map((qa) => {
                        const Icon = qa.icon;
                        if (qa.href) {
                          return (
                            <Link
                              key={qa.label}
                              href={qa.href}
                              className="p-2.5 rounded-xl border border-slate-100 hover:border-blue-200 bg-slate-50/70 flex flex-col items-center gap-1.5 text-center font-semibold text-[#10243E]"
                            >
                              <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${qa.bg}`}>
                                <Icon className="w-4 h-4" />
                              </span>
                              <span>{qa.label}</span>
                            </Link>
                          );
                        }
                        return (
                          <button
                            key={qa.label}
                            type="button"
                            onClick={() => {
                              if (qa.tab) setActiveTab(qa.tab);
                            }}
                            className="p-2.5 rounded-xl border border-slate-100 hover:border-blue-200 bg-slate-50/70 flex flex-col items-center gap-1.5 text-center font-semibold text-[#10243E] cursor-pointer"
                          >
                            <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${qa.bg}`}>
                              <Icon className="w-4 h-4" />
                            </span>
                            <span>{qa.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#10243E]">
                        Rent &amp; Payment Summary
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("brokerage")}
                        className="text-[11px] font-semibold text-[#2563EB] cursor-pointer"
                      >
                        Details →
                      </button>
                    </div>
                    <div className="h-40 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={paymentChartData}>
                          <XAxis dataKey="month" fontSize={10} />
                          <YAxis fontSize={10} />
                          <Tooltip />
                          <Bar dataKey="Amount" fill="#2563EB" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 4 Cols: Application Progress Timeline + Notifications + Ad */}
              <div className="xl:col-span-4 space-y-5">
                <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3.5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#10243E]">
                      Rental Journey Progress
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("deals")}
                      className="text-[11px] font-semibold text-[#2563EB] cursor-pointer"
                    >
                      Deals →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {appSteps.map((st, idx) => (
                      <div key={st.label} className="flex items-start gap-2.5 text-xs">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold ${
                            st.done
                              ? "bg-[#10B981] text-white"
                              : "bg-slate-100 text-slate-500 border border-slate-300"
                          }`}
                        >
                          {st.done ? "✓" : idx + 1}
                        </span>
                        <span
                          className={
                            st.done ? "font-semibold text-[#10243E]" : "text-slate-500"
                          }
                        >
                          {st.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#10243E]">
                      Recent Alerts ({data.notifications.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("notifications")}
                      className="text-[11px] font-semibold text-[#2563EB] cursor-pointer"
                    >
                      All →
                    </button>
                  </div>
                  {data.notifications.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No new alerts yet. Requirement match alerts appear here.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {data.notifications.slice(0, 3).map((n) => (
                        <div
                          key={n.id}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                        >
                          <div className="font-bold text-[#10243E]">{n.title}</div>
                          <div className="text-[11px] text-slate-500 line-clamp-1">
                            {n.body}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Profile & Settings */}
        {activeTab === "profile" && (
          <div className="space-y-6">
            <DashboardProfileShowcase
              roleLabel="Tenant Member"
              themeAccent="blue"
              fullName={data.fullName}
              email={data.email}
              mobile={data.initialProfile.mobile}
              avatarUrl={data.avatarUrl}
              fallbackAvatar="/images/avatars/tenant-1.png"
              badgeText={
                data.requirements.length > 0
                  ? `${data.requirements.length} Active Requirement`
                  : "Verified Tenant"
              }
              badgeTone="blue"
              details={[
                {
                  label: "Occupation",
                  value: data.initialProfile.occupation || "Not provided yet",
                },
                {
                  label: "Preferred Contact",
                  value: data.initialProfile.preferredContactMethod.toUpperCase(),
                },
                {
                  label: "Organisation / Business",
                  value: data.initialProfile.companyOrBusiness || "Individual",
                },
                {
                  label: "Household Members",
                  value: `${data.initialProfile.familyComposition} (${data.initialProfile.adultsCount}A / ${data.initialProfile.childrenCount}C)`,
                },
              ]}
              stats={[
                { label: "Saved", value: data.savedProperties.length },
                { label: "Requirements", value: data.requirements.length },
                { label: "Matches", value: data.matches.length, highlight: true },
                { label: "Visits / Deals", value: data.enquiries.length + data.deals.length },
              ]}
            />
            <TenantProfileForm
              initialData={data.initialProfile}
              onSaved={() => router.refresh()}
            />
          </div>
        )}

        {/* Requirements */}
        {activeTab === "requirements" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#10243E]">
                Saved Rental Requirements ({data.requirements.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingReq(null);
                  setShowWizard((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{showWizard ? "Hide Wizard" : "New Requirement"}</span>
              </button>
            </div>

            {showWizard && (
              <TenantRequirementWizard
                locations={data.locations}
                categories={data.categories}
                amenities={data.amenities}
                dbConnected={data.dbConnected}
                editingItem={editingReq}
                onSaved={() => {
                  setEditingReq(null);
                  setShowWizard(false);
                  router.refresh();
                }}
                onCancelEdit={() => {
                  setEditingReq(null);
                  setShowWizard(false);
                }}
              />
            )}

            {data.requirements.length === 0 ? (
              <div className="card-surface p-8 text-center text-sm text-[#5B6B82]">
                No saved rental requirements yet. Use the Requirement Wizard above to
                save your preferences and join the automated waitlist.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {data.requirements.map((req) => (
                  <div key={req.id} className="card-surface p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold uppercase text-[#2563EB]">
                          {req.segment} · {req.categoryName}
                        </span>
                        <h3 className="text-base font-bold text-[#10243E] mt-0.5">
                          {formatINR(req.minRent)} – {formatINR(req.maxRent)} /month
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingReq(req);
                            setShowWizard(true);
                          }}
                          className="p-2 rounded-lg border border-[#E6ECF5] text-[#10243E] hover:border-[#2563EB] cursor-pointer"
                          aria-label="Edit requirement"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRequirement(req.id)}
                          className="p-2 rounded-lg border border-[#E6ECF5] text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label="Delete requirement"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {req.locationNames.map((name) => (
                        <span
                          key={name}
                          className="px-2.5 py-0.5 rounded-md bg-[#F7F9FC] border border-[#E6ECF5] text-xs font-medium text-[#10243E]"
                        >
                          {name}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-[#5B6B82]">
                      Min {req.minBedrooms} Bed · {req.minBathrooms} Bath ·{" "}
                      {req.furnishingPreference || "Any furnishing"} · Waitlist:{" "}
                      <strong>{req.waitlistOptIn ? "On" : "Off"}</strong>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Matches & Waitlist */}
        {activeTab === "matches" && (
          <div className="card-surface p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#10243E]">
                Matched Properties &amp; Waitlist
              </h2>
              {data.requirements.length > 0 && (
                <button
                  type="button"
                  disabled={matchingBusy}
                  onClick={runMatchingForAll}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{matchingBusy ? "Evaluating..." : "Run Matching Engine"}</span>
                </button>
              )}
            </div>
            {matchStatusMsg && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#10243E]">
                {matchStatusMsg}
              </div>
            )}
            {filteredMatches.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl space-y-3">
                <p className="text-sm font-semibold text-[#10243E]">
                  No Genuine Property Matches Found Right Now
                </p>
                <p className="text-xs text-[#5B6B82] max-w-xl mx-auto leading-relaxed">
                  Flat on Rent never fabricates listings to fill match quotas. With your
                  saved requirement and waitlist enabled, you will be notified as soon
                  as an approved property meets your criteria.
                </p>
                <Link
                  href="/properties"
                  className="inline-block px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold"
                >
                  Browse All Approved Listings
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMatches.map((m) => (
                  <Link
                    key={m.id}
                    href={`/properties/${m.propertySlug}`}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] hover:border-[#2563EB] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-mono text-[#2563EB]">
                        {m.propertyCode} · {m.score}% Match
                      </div>
                      <div className="text-sm font-bold text-[#10243E]">{m.title}</div>
                      <div className="text-xs text-[#5B6B82]">{m.displayLocality}</div>
                    </div>
                    <div className="text-sm font-bold text-[#10243E]">
                      {formatINR(m.monthlyRent)}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Saved */}
        {activeTab === "saved" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">Saved Properties</h2>
            {filteredSaved.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                You haven&apos;t bookmarked any properties matching your filter yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredSaved.map((s) => (
                  <Link
                    key={s.id}
                    href={`/properties/${s.propertySlug}`}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] hover:border-[#2563EB] flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-mono text-[#2563EB]">
                        {s.propertyCode}
                      </div>
                      <div className="text-sm font-bold text-[#10243E]">{s.title}</div>
                      <div className="text-xs text-[#5B6B82]">{s.displayLocality}</div>
                    </div>
                    <div className="text-sm font-bold">{formatINR(s.monthlyRent)}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Enquiries */}
        {activeTab === "enquiries" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              My Enquiries &amp; Site Visit Schedule
            </h2>
            {data.enquiries.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No property enquiries submitted yet.
              </div>
            ) : (
              <div className="space-y-3">
                {data.enquiries.map((e) => (
                  <div
                    key={e.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-mono text-[#2563EB]">
                        {e.enquiryCode}
                      </div>
                      <div className="text-sm font-bold text-[#10243E]">
                        {e.propertyTitle}
                      </div>
                      <div className="text-xs text-[#5B6B82]">
                        Preferred Visit: {e.preferredVisitDate || "To be confirmed"}
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white border border-[#DCE5F2] text-xs font-semibold">
                      {e.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Deals */}
        {activeTab === "deals" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">Deal Status</h2>
            {data.deals.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No active rental deals yet.
              </div>
            ) : (
              <div className="space-y-3">
                {data.deals.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-mono text-[#2563EB]">
                        {d.dealCode}
                      </div>
                      <div className="text-sm font-bold text-[#10243E]">
                        {d.propertyTitle}
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#16A36A] text-xs font-semibold">
                      {d.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Brokerage Statement */}
        {activeTab === "brokerage" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              My Applicable Tenant Brokerage Statement
            </h2>
            <p className="text-xs text-[#5B6B82]">
              Shows only your own tenant-side written terms, waivers, and receipts.
            </p>
            {data.brokerageEntries.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No tenant brokerage entries recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E6ECF5] text-[#5B6B82]">
                      <th className="py-3 pr-4">Deal</th>
                      <th className="py-3 pr-4">Original</th>
                      <th className="py-3 pr-4">Discount/Waiver</th>
                      <th className="py-3 pr-4">Payable</th>
                      <th className="py-3 pr-4">Paid</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.brokerageEntries.map((b) => (
                      <tr key={b.id} className="border-b border-[#EDF2F7]">
                        <td className="py-3 pr-4 font-mono font-semibold">
                          {b.dealCode}
                        </td>
                        <td className="py-3 pr-4">{formatINR(b.originalAmount)}</td>
                        <td className="py-3 pr-4 text-[#16A36A]">
                          -{formatINR(b.discountAmount + b.waiverAmount)}
                        </td>
                        <td className="py-3 pr-4 font-bold">
                          {formatINR(b.finalPayable)}
                        </td>
                        <td className="py-3 pr-4">{formatINR(b.amountReceived)}</td>
                        <td className="py-3">{b.collectionStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Dedicated Advertisements View */}
        {activeTab === "ads" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              Featured Sponsored Partner Offers
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.dashboardAds.map((ad) => (
                <AdBannerSlot key={ad.id} ad={ad} variant="horizontal" compact />
              ))}
            </div>
          </div>
        )}

        {/* Notifications & Maintenance / Support */}
        {activeTab === "notifications" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-surface p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#2563EB]" />
                Notifications
              </h2>
              {data.notifications.length === 0 ? (
                <div className="p-6 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                  No notifications yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.notifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-[#10243E]">
                        <span>{n.title}</span>
                        <span className="text-[#5B6B82]">
                          {formatDateIN(n.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-[#5B6B82] mt-1">{n.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={submitSupport} className="card-surface p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
                <LifeBuoy className="w-5 h-5 text-[#2563EB]" />
                Maintenance &amp; Support Ticket
              </h2>
              {supportMsg && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#10243E] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                  <span>{supportMsg}</span>
                </div>
              )}
              <input
                value={supportSubject}
                onChange={(e) => setSupportSubject(e.target.value)}
                placeholder="Subject (e.g., AC / Plumbing repair or Site Visit Help)"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
              />
              <textarea
                value={supportDesc}
                onChange={(e) => setSupportDesc(e.target.value)}
                rows={4}
                placeholder="Describe your request..."
                className="w-full p-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none resize-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Submit Support Ticket
              </button>
            </form>
          </div>
        )}

        {/* Messages & Enquiries Thread */}
        {activeTab === "messages" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#2563EB]" />
              Messages &amp; Enquiries Coordination
            </h2>
            <div className="space-y-2.5 max-h-64 overflow-y-auto">
              {tenantMessages.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] text-xs space-y-1"
                >
                  <div className="flex justify-between font-bold text-[#10243E]">
                    <span>{m.sender}</span>
                    <span className="text-slate-400">{m.time}</span>
                  </div>
                  <p className="text-slate-600">{m.text}</p>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!tenantReply.trim()) return;
                setTenantMessages((prev) => [
                  ...prev,
                  {
                    id: `m-${Date.now()}`,
                    sender: data.fullName,
                    text: tenantReply.trim(),
                    time: "Just now",
                  },
                ]);
                setTenantReply("");
              }}
              className="flex gap-2"
            >
              <input
                value={tenantReply}
                onChange={(e) => setTenantReply(e.target.value)}
                placeholder="Write a message to your assigned Field Coordinator..."
                className="flex-1 h-10 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
              >
                Send Message
              </button>
            </form>
          </div>
        )}

        {/* Maintenance & Complaints */}
        {activeTab === "maintenance" && (
          <form onSubmit={submitSupport} className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#2563EB]" />
              Maintenance &amp; Repair Requests
            </h2>
            <p className="text-xs text-[#5B6B82]">
              Report electrical, plumbing, AC, or society maintenance requests directly to Operations.
            </p>
            {supportMsg && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#10243E] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                <span>{supportMsg}</span>
              </div>
            )}
            <input
              value={supportSubject}
              onChange={(e) => setSupportSubject(e.target.value)}
              placeholder="Issue category (e.g., AC not cooling / Tap leakage)"
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            />
            <textarea
              value={supportDesc}
              onChange={(e) => setSupportDesc(e.target.value)}
              rows={4}
              placeholder="Describe room/flat details and preferred technician visit timing..."
              className="w-full p-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none resize-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Submit Maintenance Request
            </button>
          </form>
        )}

        {/* Owner / Agent Details */}
        {activeTab === "contacts" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#2563EB]" />
              Verified Owner &amp; Coordinator Details
            </h2>
            <p className="text-xs text-[#5B6B82]">
              Privacy-first coordination: verified property contacts &amp; field advisors unlock cleanly when a visit or deal is active.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] space-y-1">
                <div className="font-bold text-[#10243E]">Flat-on-Rent Operations Coordinator</div>
                <div className="text-slate-600">Palghar &amp; Boisar Hub · Assisted Site Visits</div>
                <div className="font-mono text-[#2563EB]">support@flat-on-rent.local</div>
              </div>
              {data.deals.map((d) => (
                <div
                  key={d.id}
                  className="p-4 rounded-xl bg-blue-50/40 border border-blue-200 space-y-1"
                >
                  <div className="font-bold text-[#10243E]">{d.propertyTitle}</div>
                  <div className="text-slate-600">Deal {d.dealCode} · Status: {d.status}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Documents */}
        {activeTab === "documents" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#2563EB]" />
              My Rental &amp; Identity Documents
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] space-y-1">
                <div className="font-bold text-[#10243E]">Identity Verification</div>
                <div className="text-[#10B981] font-semibold">
                  {data.initialProfile.mobile ? "Mobile Verified" : "Pending Setup"}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] space-y-1">
                <div className="font-bold text-[#10243E]">Occupation &amp; Household</div>
                <div className="text-slate-600">
                  {data.initialProfile.occupation || "Add in Profile & Settings"}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] space-y-1">
                <div className="font-bold text-[#10243E]">Lease Agreements</div>
                <div className="text-slate-600">{data.deals.length} active record(s)</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
            >
              Update Tenant KYC &amp; Profile →
            </button>
          </div>
        )}

        {/* Reviews & Feedback */}
        {activeTab === "reviews" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <Star className="w-5 h-5 text-[#F59E0B]" />
              Rate Your Rental &amp; Site Visit Experience
            </h2>
            {reviewSaved && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                Thank you! Your {reviewRating}-star verified tenant feedback was recorded.
              </div>
            )}
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    reviewRating >= star
                      ? "bg-amber-50 border-amber-300 text-amber-700"
                      : "bg-white border-slate-200 text-slate-400"
                  }`}
                >
                  {star} ★
                </button>
              ))}
            </div>
            <textarea
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              rows={3}
              placeholder="Share feedback on verified listings, owner coordination, or field visits..."
              className="w-full p-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (reviewNote.trim().length > 3) setReviewSaved(true);
              }}
              className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
            >
              Submit Feedback
            </button>
          </div>
        )}
      </DashboardWorkspaceFrame>
    </DashboardPortalShell>
  );
}
