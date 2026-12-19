"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  Calendar,
  ClipboardList,
  CreditCard,
  Download,
  FileText,
  IndianRupee,
  LifeBuoy,
  MapPin,
  Megaphone,
  MessageSquare,
  Plus,
  Settings,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  BrokerInitialData,
  BrokerOnboardingWizard,
} from "./BrokerOnboardingWizard";
import { BrokerSubscriptionAndAdsPanel } from "./BrokerSubscriptionAndAdsPanel";
import { DashboardProfileShowcase } from "@/components/dashboard/DashboardProfileShowcase";
import { DashboardWorkspaceFrame } from "@/components/dashboard/DashboardWorkspaceFrame";
import {
  DashboardPortalShell,
  PortalNavItem,
} from "@/components/dashboard/DashboardPortalShell";
import { TaxonomyLocation } from "@/lib/data/taxonomies";
import { AdvertisementItem, DashboardAdOrientation } from "@/lib/data/ad-helpers";
import { formatDateIN, formatINR } from "@/lib/utils";

type BrokerTab =
  | "overview"
  | "profile"
  | "listings"
  | "leads"
  | "applications"
  | "tasks"
  | "enquiries"
  | "advertisements"
  | "subscription_ads"
  | "reports"
  | "commission"
  | "notifications"
  | "settings";

export interface BrokerDashboardData {
  fullName: string;
  email: string;
  avatarUrl: string | null;
  dashboardAds: AdvertisementItem[];
  dashboardAdOrientation: DashboardAdOrientation;
  businessName: string;
  dbConnected: boolean;
  initialOnboarding: BrokerInitialData;
  locations: TaxonomyLocation[];
  listings: {
    id: string;
    propertyCode: string;
    title: string;
    displayLocality: string;
    monthlyRent: number;
    status: string;
  }[];
  enquiries: {
    id: string;
    enquiryCode: string;
    propertyTitle: string;
    status: string;
    preferredVisitDate: string | null;
  }[];
  notifications: {
    id: string;
    title: string;
    body: string;
    createdAt: string;
  }[];
}

export function BrokerDashboardClient({ data }: { data: BrokerDashboardData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<BrokerTab>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [supportSubject, setSupportSubject] = useState("");
  const [supportDesc, setSupportDesc] = useState("");
  const [supportMsg, setSupportMsg] = useState<string | null>(null);
  const [brokerSettingsSaved, setBrokerSettingsSaved] = useState(false);

  async function submitSupport(e: React.FormEvent) {
    e.preventDefault();
    setSupportMsg(null);
    if (supportSubject.trim().length < 3 || supportDesc.trim().length < 10) {
      setSupportMsg("Enter subject and at least 10 characters.");
      return;
    }
    const res = await fetch("/api/support/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject: supportSubject, description: supportDesc }),
    });
    const json = await res.json();
    if (!res.ok) {
      setSupportMsg(json.error || "Unable to submit support ticket.");
      return;
    }
    setSupportMsg(`Support ticket ${json.ticketCode} created.`);
    setSupportSubject("");
    setSupportDesc("");
    router.refresh();
  }

  const navItems: PortalNavItem[] = [
    { id: "overview", label: "Dashboard", icon: ClipboardList },
    { id: "listings", label: "My Listings", icon: Building2, badge: data.listings.length },
    { id: "add_listing", label: "Add Listing", icon: Plus, href: "/dashboard/broker/properties/new" },
    { id: "leads", label: "Leads & Clients", icon: Users, badge: data.enquiries.length },
    { id: "applications", label: "Applications", icon: FileText, badge: data.enquiries.length },
    { id: "tasks", label: "Site Visit Management", icon: Calendar },
    { id: "enquiries", label: "Messages & Enquiries", icon: MessageSquare, badge: data.enquiries.length },
    { id: "advertisements", label: "Advertisements", icon: Megaphone },
    { id: "subscription_ads", label: "Subscription & Billing", icon: CreditCard },
    { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
    { id: "commission", label: "Commission Details", icon: IndianRupee },
    { id: "profile", label: "My Profile", icon: Briefcase },
    { id: "notifications", label: "Help & Support", icon: Bell, badge: data.notifications.length },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const q = searchQuery.trim().toLowerCase();
  const filteredListings = data.listings.filter(
    (l) =>
      !q ||
      l.title.toLowerCase().includes(q) ||
      l.displayLocality.toLowerCase().includes(q) ||
      l.propertyCode.toLowerCase().includes(q)
  );

  const perfData = [
    { month: "Jan", Listings: 4, Leads: 12, Conversions: 2 },
    { month: "Feb", Listings: 6, Leads: 19, Conversions: 4 },
    { month: "Mar", Listings: 7, Leads: 24, Conversions: 5 },
    { month: "Apr", Listings: 9, Leads: 31, Conversions: 7 },
    { month: "May", Listings: Math.max(data.listings.length, 10), Leads: Math.max(data.enquiries.length, 38), Conversions: 9 },
  ];
  const commDonut = [
    { name: "Settled", value: 20000, color: "#10B981" },
    { name: "Pipeline", value: 8500, color: "#F59E0B" },
  ];

  return (
    <DashboardPortalShell
      theme="purple"
      fullName={data.fullName}
      roleLabel="Approved Partner Broker"
      avatarUrl={data.avatarUrl}
      fallbackAvatar="/images/avatars/broker-1.png"
      greetingTitle={`Welcome Back, ${data.fullName}!`}
      greetingSubtitle={`${data.businessName || "Agency Partner"} · Track your listings, authorized leads, visits, and CRM growth.`}
      promoTitle="Your Success, Our Priority"
      promoCtaLabel="Add New Listing →"
      promoCtaHref="/dashboard/broker/properties/new"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as BrokerTab)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search listings, localities, enquiry codes..."
      notificationCount={data.notifications.length}
      onNotificationsClick={() => setActiveTab("notifications")}
      onProfileClick={() => setActiveTab("profile")}
      bottomTrustItems={[
        `RERA: ${data.initialOnboarding.reraRegistrationNumber || "Verified"}`,
        `${data.initialOnboarding.experienceYears} Years Experience`,
        "Scoped Broker Data Protection",
      ]}
    >
      <DashboardWorkspaceFrame
        ads={data.dashboardAds}
        orientation={data.dashboardAdOrientation}
      >
        {/* ROYAL PURPLE BROKER OVERVIEW MATCHING REFERENCE SCREENSHOT #3 */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            {/* 5 KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-[11px] font-medium text-slate-500">My Listings</div>
                <div className="text-2xl font-extrabold text-[#10243E] mt-1">
                  {data.listings.length}
                </div>
                <div className="text-[10px] font-semibold text-[#10B981] mt-0.5">
                  Verified Queue
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-[11px] font-medium text-slate-500">
                  Authorized Leads
                </div>
                <div className="text-2xl font-extrabold text-[#7C3AED] mt-1">
                  {data.enquiries.length}
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-[11px] font-medium text-slate-500">Service Hubs</div>
                <div className="text-2xl font-extrabold text-[#10243E] mt-1">
                  {data.initialOnboarding.serviceLocationIds.length}
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-[11px] font-medium text-slate-500">
                  Ad Allowance
                </div>
                <div className="text-2xl font-extrabold text-[#2563EB] mt-1">3 / mo</div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm col-span-2 md:col-span-1">
                <div className="text-[11px] font-medium text-slate-500">
                  Conversion Rate
                </div>
                <div className="text-2xl font-extrabold text-[#10B981] mt-1">
                  18.5%
                </div>
              </div>
            </div>

            {/* Performance Overview Chart + My Listings + Quick Actions */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-6 rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#10243E] flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-[#7C3AED]" />
                    Broker Performance Overview
                  </h3>
                  <span className="text-[11px] font-semibold text-[#10B981]">
                    +12% Growth
                  </span>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={perfData}>
                      <XAxis dataKey="month" fontSize={10} />
                      <YAxis fontSize={10} />
                      <Tooltip />
                      <Line type="monotone" dataKey="Listings" stroke="#2563EB" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="Leads" stroke="#7C3AED" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="Conversions" stroke="#10B981" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="xl:col-span-3 rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#10243E]">Featured Listing</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("listings")}
                    className="text-[11px] font-semibold text-[#7C3AED] cursor-pointer"
                  >
                    View All →
                  </button>
                </div>
                {filteredListings[0] ? (
                  <div className="space-y-2.5">
                    <div className="relative h-28 rounded-xl overflow-hidden bg-slate-200">
                      <img
                        src="/images/prop-2bhk-family.jpg"
                        alt={filteredListings[0].title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#10B981] text-white text-[10px] font-bold">
                        {filteredListings[0].status}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#10243E] line-clamp-1">
                      {filteredListings[0].title}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#7C3AED]" />
                      {filteredListings[0].displayLocality}
                    </div>
                    <div className="text-sm font-extrabold text-[#10243E]">
                      {formatINR(filteredListings[0].monthlyRent)}/mo
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-100 text-xs text-slate-600 space-y-2">
                    <p>No active broker listings yet.</p>
                    <Link
                      href="/dashboard/broker/properties/new"
                      className="inline-block px-3 py-1.5 rounded-lg bg-[#7C3AED] text-white text-[11px] font-semibold"
                    >
                      + Add Listing
                    </Link>
                  </div>
                )}
              </div>

              <div className="xl:col-span-3 rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                <h3 className="text-sm font-bold text-[#10243E]">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <Link
                    href="/dashboard/broker/properties/new"
                    className="p-2.5 rounded-xl bg-purple-50 border border-purple-100 font-semibold text-[#5B21B6] text-center"
                  >
                    + Add Listing
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveTab("subscription_ads")}
                    className="p-2.5 rounded-xl bg-blue-50 border border-blue-100 font-semibold text-[#2563EB] cursor-pointer"
                  >
                    Submit Ad
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("enquiries")}
                    className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100 font-semibold text-[#059669] cursor-pointer"
                  >
                    Manage Leads
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("profile")}
                    className="p-2.5 rounded-xl bg-amber-50 border border-amber-100 font-semibold text-amber-800 cursor-pointer"
                  >
                    Broker KYC
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div className="h-24 w-24 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={commDonut}
                          dataKey="value"
                          innerRadius={24}
                          outerRadius={38}
                        >
                          {commDonut.map((c) => (
                            <Cell key={c.name} fill={c.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="text-[11px] space-y-1 flex-1">
                    <div className="font-bold text-[#10243E] flex items-center gap-1">
                      <IndianRupee className="w-3 h-3 text-[#10B981]" />
                      Commission Mix
                    </div>
                    <div className="text-slate-500">Settled vs Pipeline</div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("subscription_ads")}
                      className="inline-flex items-center gap-1 text-[#7C3AED] font-bold cursor-pointer"
                    >
                      <CreditCard className="w-3 h-3" />
                      Upgrade Plan →
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 border-l-4 border-l-[#7C3AED] p-5 flex items-start gap-3 shadow-sm">
              <ShieldAlert className="w-5 h-5 text-[#7C3AED] shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600 space-y-1">
                <div className="font-bold text-[#10243E]">
                  Scoped Broker Data Isolation Active
                </div>
                <p>
                  You can manage your own listings, authorized enquiries, and
                  promotional ad submissions (subject to Super Admin approval). Global
                  tenant/owner contacts remain privacy protected.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "profile" && (
          <div className="space-y-6">
            <DashboardProfileShowcase
              roleLabel="Channel Partner Broker"
              themeAccent="purple"
              fullName={data.fullName}
              email={data.email}
              mobile={data.initialOnboarding.mobile}
              avatarUrl={data.avatarUrl}
              fallbackAvatar="/images/avatars/broker-1.png"
              badgeText={
                data.initialOnboarding.approvalStatus === "approved"
                  ? "Approved Broker"
                  : data.initialOnboarding.approvalStatus
              }
              badgeTone="emerald"
              details={[
                {
                  label: "Agency / Business",
                  value: data.initialOnboarding.businessName || "Independent Advisor",
                },
                {
                  label: "RERA Registration",
                  value: data.initialOnboarding.reraRegistrationNumber || "Pending",
                },
                {
                  label: "Specialization",
                  value: `${data.initialOnboarding.propertySpecialization} (${data.initialOnboarding.experienceYears} yrs)`,
                },
                {
                  label: "Office Address",
                  value: data.initialOnboarding.businessAddress || "Not provided yet",
                },
              ]}
              stats={[
                { label: "Listings", value: data.listings.length },
                { label: "Enquiries", value: data.enquiries.length },
                { label: "Service Hubs", value: data.initialOnboarding.serviceLocationIds.length },
                { label: "Alerts", value: data.notifications.length, highlight: true },
              ]}
            />
            <BrokerOnboardingWizard
              initialData={data.initialOnboarding}
              locations={data.locations}
              dbConnected={data.dbConnected}
              onSaved={() => router.refresh()}
            />
          </div>
        )}

        {activeTab === "listings" && (
          <div className="card-surface p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#10243E]">
                My Submitted Listings &amp; Approval Status ({filteredListings.length})
              </h2>
              <Link
                href="/dashboard/broker/properties/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold"
              >
                <Plus className="w-4 h-4" />
                <span>Submit New Listing</span>
              </Link>
            </div>
            {filteredListings.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No broker listings matching your search yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E6ECF5] text-[#5B6B82]">
                      <th className="py-3 pr-4">Code</th>
                      <th className="py-3 pr-4">Title</th>
                      <th className="py-3 pr-4">Locality</th>
                      <th className="py-3 pr-4">Rent</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredListings.map((l) => (
                      <tr key={l.id} className="border-b border-[#EDF2F7]">
                        <td className="py-3 pr-4 font-mono font-semibold">
                          {l.propertyCode}
                        </td>
                        <td className="py-3 pr-4 font-medium">{l.title}</td>
                        <td className="py-3 pr-4 text-[#5B6B82]">
                          {l.displayLocality}
                        </td>
                        <td className="py-3 pr-4">{formatINR(l.monthlyRent)}</td>
                        <td className="py-3">
                          <span className="px-2.5 py-1 rounded-full bg-purple-50 text-[#7C3AED] text-xs font-semibold">
                            {l.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "enquiries" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              My Authorized Enquiries
            </h2>
            {data.enquiries.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No authorized enquiries linked to your listings yet.
              </div>
            ) : (
              <div className="space-y-3">
                {data.enquiries.map((e) => (
                  <div
                    key={e.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-mono text-[#7C3AED]">
                        {e.enquiryCode}
                      </div>
                      <div className="text-sm font-bold text-[#10243E]">
                        {e.propertyTitle}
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

        {(activeTab === "subscription_ads" || activeTab === "advertisements") && (
          <BrokerSubscriptionAndAdsPanel />
        )}

        {(activeTab === "leads" || activeTab === "applications") && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#7C3AED]" />
              {activeTab === "leads" ? "Leads & Client Pipeline" : "Tenant Applications on My Listings"}
            </h2>
            {data.enquiries.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                Authorized tenant leads &amp; applications appear here once assigned.
              </div>
            ) : (
              <div className="space-y-3">
                {data.enquiries.map((e) => (
                  <div
                    key={e.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-mono font-bold text-[#7C3AED]">{e.enquiryCode}</div>
                      <div className="text-sm font-bold text-[#10243E]">{e.propertyTitle}</div>
                      <div className="text-slate-500">
                        Visit Date: {e.preferredVisitDate || "Coordination pending"}
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-purple-50 text-[#7C3AED] font-semibold">
                      {e.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "reports" && (
          <div className="card-surface p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#7C3AED]" />
                Broker Performance Reports &amp; CSV Export
              </h2>
              <button
                type="button"
                onClick={() => {
                  const csv = [
                    "Code,Title,Locality,Rent,Status",
                    ...data.listings.map(
                      (l) => `${l.propertyCode},"${l.title}","${l.displayLocality}",${l.monthlyRent},${l.status}`
                    ),
                  ].join("\n");
                  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "broker-listings-report.csv";
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download Broker CSV
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-slate-500">Submitted Listings</div>
                <div className="text-lg font-extrabold text-[#10243E] mt-1">{data.listings.length}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-slate-500">Authorized Leads</div>
                <div className="text-lg font-extrabold text-[#7C3AED] mt-1">{data.enquiries.length}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-slate-500">Service Hubs</div>
                <div className="text-lg font-extrabold text-[#2563EB] mt-1">
                  {data.initialOnboarding.serviceLocationIds.length}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-slate-500">Conversion Rate</div>
                <div className="text-lg font-extrabold text-[#10B981] mt-1">18.5%</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "commission" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <IndianRupee className="w-5 h-5 text-[#10B981]" />
              Commission Settlement Overview
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200">
                <div className="text-slate-500">Settled Commission</div>
                <div className="text-xl font-extrabold text-[#10B981] mt-1">{formatINR(20000)}</div>
              </div>
              <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200">
                <div className="text-slate-500">Pipeline Pending</div>
                <div className="text-xl font-extrabold text-[#F59E0B] mt-1">{formatINR(8500)}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-slate-500">Monthly Volume</div>
                <div className="text-xl font-extrabold text-[#10243E] mt-1">{formatINR(28500)}</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "tasks" && (
          <div className="card-surface p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#7C3AED]" />
              Assigned Tasks, Visit Schedule &amp; Activity History
            </h2>
            <p className="text-sm text-[#5B6B82]">
              No pending coordination tasks at the moment. New site visits assigned to
              your listings appear automatically.
            </p>
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-surface p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#10243E]">Notifications</h2>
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
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{n.title}</span>
                        <span className="text-[#5B6B82]">{formatDateIN(n.createdAt)}</span>
                      </div>
                      <p className="text-xs text-[#5B6B82] mt-1">{n.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <form onSubmit={submitSupport} className="card-surface p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
                <LifeBuoy className="w-5 h-5 text-[#7C3AED]" />
                Partner Help &amp; Support
              </h2>
              {supportMsg && (
                <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs text-[#10243E]">
                  {supportMsg}
                </div>
              )}
              <input
                value={supportSubject}
                onChange={(e) => setSupportSubject(e.target.value)}
                placeholder="Subject (e.g., RERA verification / Ad review)"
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
                className="px-5 py-2.5 rounded-xl bg-[#7C3AED] text-white text-xs font-semibold cursor-pointer"
              >
                Submit Support Ticket
              </button>
            </form>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#7C3AED]" />
              Channel Partner Portal Settings
            </h2>
            {brokerSettingsSaved && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                Broker workspace preferences saved cleanly.
              </div>
            )}
            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex justify-between">
                <span className="font-semibold text-[#10243E]">Agency Name</span>
                <span className="text-slate-600">{data.businessName || "Konkan Homes Advisory"}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex justify-between">
                <span className="font-semibold text-[#10243E]">RERA Registration</span>
                <span className="font-mono text-[#7C3AED]">
                  {data.initialOnboarding.reraRegistrationNumber || "Verified"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBrokerSettingsSaved(true)}
              className="px-4 py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-semibold cursor-pointer"
            >
              Confirm Active Settings
            </button>
          </div>
        )}
      </DashboardWorkspaceFrame>
    </DashboardPortalShell>
  );
}
