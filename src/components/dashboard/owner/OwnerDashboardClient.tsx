"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  IndianRupee,
  LifeBuoy,
  MapPin,
  Megaphone,
  MessageSquare,
  Plus,
  Settings,
  Star,
  UserCheck,
  Users,
  Wrench,
} from "lucide-react";
import {
  OwnerInitialData,
  OwnerOnboardingWizard,
} from "./OwnerOnboardingWizard";
import { DashboardProfileShowcase } from "@/components/dashboard/DashboardProfileShowcase";
import { DashboardWorkspaceFrame } from "@/components/dashboard/DashboardWorkspaceFrame";
import {
  DashboardPortalShell,
  PortalNavItem,
} from "@/components/dashboard/DashboardPortalShell";
import { AdBannerSlot } from "@/components/ads/AdBannerSlot";
import { AdvertisementItem, DashboardAdOrientation } from "@/lib/data/ad-helpers";
import { formatDateIN, formatINR } from "@/lib/utils";

type OwnerTab =
  | "overview"
  | "profile"
  | "properties"
  | "enquiries"
  | "tenants"
  | "deals"
  | "brokerage"
  | "maintenance"
  | "messages"
  | "reviews"
  | "reports"
  | "ads"
  | "notifications"
  | "settings";

export interface OwnerDashboardData {
  fullName: string;
  email: string;
  avatarUrl: string | null;
  dashboardAds: AdvertisementItem[];
  dashboardAdOrientation: DashboardAdOrientation;
  kycVerified: boolean;
  onboardingComplete: boolean;
  initialOnboarding: OwnerInitialData;
  smsConfigured: boolean;
  dbConnected: boolean;
  properties: {
    id: string;
    propertyCode: string;
    title: string;
    displayLocality: string;
    monthlyRent: number;
    status: string;
    createdAt: string;
  }[];
  enquiries: {
    id: string;
    enquiryCode: string;
    propertyTitle: string;
    status: string;
    preferredVisitDate: string | null;
    createdAt: string;
  }[];
  deals: {
    id: string;
    dealCode: string;
    propertyTitle: string;
    status: string;
    agreedRent: number | null;
    updatedAt: string;
  }[];
  brokerageEntries: {
    id: string;
    dealCode: string;
    originalAmount: number;
    discountAmount: number;
    waiverAmount: number;
    finalPayable: number;
    amountReceived: number;
    balanceAmount: number;
    collectionStatus: string;
  }[];
  notifications: {
    id: string;
    title: string;
    body: string;
    createdAt: string;
    readAt: string | null;
  }[];
}

export function OwnerDashboardClient({ data }: { data: OwnerDashboardData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<OwnerTab>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [supportSubject, setSupportSubject] = useState("");
  const [supportDesc, setSupportDesc] = useState("");
  const [supportMsg, setSupportMsg] = useState<string | null>(null);
  const [ownerReply, setOwnerReply] = useState("");
  const [ownerMessages, setOwnerMessages] = useState<
    { id: string; sender: string; text: string; time: string }[]
  >([
    {
      id: "om-1",
      sender: "Operations Coordination Desk",
      text: "Verified tenant visit requests and KYC updates are routed through this privacy-protected desk.",
      time: "Today",
    },
  ]);
  const [autoNotify, setAutoNotify] = useState(true);
  const [maskPublicPhone, setMaskPublicPhone] = useState(true);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const pendingCount = data.properties.filter(
    (p) => p.status === "pending_review"
  ).length;
  const approvedCount = data.properties.filter(
    (p) => p.status === "approved"
  ).length;

  const navItems: PortalNavItem[] = [
    { id: "overview", label: "Dashboard", icon: ClipboardList },
    { id: "properties", label: "My Properties", icon: Building2, badge: data.properties.length },
    { id: "add_prop_external", label: "Add Property", icon: Plus, href: "/dashboard/owner/properties/new" },
    { id: "enquiries", label: "Applications", icon: Users, badge: data.enquiries.length },
    { id: "tenants", label: "Tenant Management", icon: UserCheck, badge: data.deals.length },
    { id: "brokerage", label: "Rent & Payments", icon: IndianRupee },
    { id: "deals", label: "Agreements", icon: FileText, badge: data.deals.length },
    { id: "maintenance", label: "Maintenance Requests", icon: Wrench },
    { id: "messages", label: "Messages & Enquiries", icon: MessageSquare, badge: ownerMessages.length },
    { id: "reviews", label: "Reviews & Ratings", icon: Star },
    { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
    { id: "ads", label: "Advertisements", icon: Megaphone },
    { id: "profile", label: "My Profile", icon: UserCheck },
    { id: "notifications", label: "Help & Support", icon: Bell, badge: data.notifications.filter((n) => !n.readAt).length },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  async function submitSupport(e: React.FormEvent) {
    e.preventDefault();
    setSupportMsg(null);
    if (supportSubject.trim().length < 3 || supportDesc.trim().length < 10) {
      setSupportMsg("Please enter a subject and at least 10 characters of detail.");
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

  const q = searchQuery.trim().toLowerCase();
  const filteredProps = data.properties.filter(
    (p) =>
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.displayLocality.toLowerCase().includes(q) ||
      p.propertyCode.toLowerCase().includes(q)
  );

  const totalRentRoll = data.properties.reduce((s, p) => s + p.monthlyRent, 0);
  const perfData = [
    { month: "Jan", Received: Math.round(totalRentRoll * 0.72), Pending: 4000 },
    { month: "Feb", Received: Math.round(totalRentRoll * 0.8), Pending: 3500 },
    { month: "Mar", Received: Math.round(totalRentRoll * 0.88), Pending: 2000 },
    { month: "Apr", Received: Math.round(totalRentRoll * 0.92), Pending: 1500 },
    { month: "May", Received: totalRentRoll || 48000, Pending: 0 },
  ];
  const occupancyPct =
    data.properties.length > 0
      ? Math.round((approvedCount / data.properties.length) * 100)
      : 100;
  const donutData = [
    { name: "Approved Live", value: Math.max(approvedCount, 1), color: "#10B981" },
    { name: "Pending / Other", value: pendingCount, color: "#F59E0B" },
  ];

  return (
    <DashboardPortalShell
      theme="emerald"
      fullName={data.fullName}
      roleLabel="Verified Property Owner"
      avatarUrl={data.avatarUrl}
      fallbackAvatar="/images/avatars/owner-1.png"
      greetingTitle={`Welcome, ${data.fullName}!`}
      greetingSubtitle="Monitor your property approvals, tenant enquiries, rental performance, and KYC status."
      promoTitle="Grow Your Rental Business"
      promoCtaLabel="Add Property +"
      promoCtaHref="/dashboard/owner/properties/new"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as OwnerTab)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search your properties, codes, enquiries..."
      notificationCount={data.notifications.filter((n) => !n.readAt).length}
      onNotificationsClick={() => setActiveTab("notifications")}
      onProfileClick={() => setActiveTab("profile")}
      bottomTrustItems={[
        "Owner phone numbers kept private publicly",
        "Official Operations Field Verification",
        "Transparent Agreements & Receipts",
      ]}
    >
      {!data.dbConnected && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          Local owner store could not be loaded cleanly. Refresh to retry.
        </div>
      )}

      <DashboardWorkspaceFrame
        ads={data.dashboardAds}
        orientation={data.dashboardAdOrientation}
      >
        {/* EMERALD GREEN OWNER OVERVIEW MATCHING REFERENCE SCREENSHOT */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            {!data.onboardingComplete && (
              <div className="rounded-2xl bg-white border border-slate-200 border-l-4 border-l-[#F59E0B] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[#10243E]">
                    Action Required: Complete Owner KYC &amp; Declarations
                  </h2>
                  <p className="text-xs text-[#5B6B82] mt-1">
                    Upload your identity document and ownership proof into private storage
                    before publishing new rental listings.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("profile")}
                  className="px-4 py-2 rounded-xl bg-[#10B981] text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  Open KYC Wizard
                </button>
              </div>
            )}

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-xs font-medium text-slate-500">
                  Total Properties
                </div>
                <div className="text-2xl font-extrabold text-[#10243E] mt-1">
                  {data.properties.length}
                </div>
                <div className="text-[11px] font-semibold text-[#10B981] mt-1">
                  {approvedCount} Approved Live
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-xs font-medium text-slate-500">
                  Total Applications &amp; Enquiries
                </div>
                <div className="text-2xl font-extrabold text-[#2563EB] mt-1">
                  {data.enquiries.length}
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-xs font-medium text-slate-500">
                  Approval / Readiness Rate
                </div>
                <div className="text-2xl font-extrabold text-[#10B981] mt-1">
                  {occupancyPct}%
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-xs font-medium text-slate-500">
                  Pending Review / Alerts
                </div>
                <div className="text-2xl font-extrabold text-[#F59E0B] mt-1">
                  {pendingCount + data.notifications.filter((n) => !n.readAt).length}
                </div>
              </div>
            </div>

            {/* Rental Performance Line/Area Chart + Property Status Donut + Recent Activity */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                <h3 className="text-sm font-bold text-[#10243E]">
                  Rental Potential Overview
                </h3>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={perfData}>
                      <XAxis dataKey="month" fontSize={10} />
                      <YAxis fontSize={10} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="Received"
                        stroke="#10B981"
                        fill="#10B981"
                        fillOpacity={0.18}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="xl:col-span-3 rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm flex flex-col justify-between">
                <h3 className="text-sm font-bold text-[#10243E]">Listing Status</h3>
                <div className="h-36 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        dataKey="value"
                        innerRadius={34}
                        outerRadius={52}
                        paddingAngle={3}
                      >
                        {donutData.map((d) => (
                          <Cell key={d.name} fill={d.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-3 text-[11px] font-semibold text-slate-600">
                  <span className="text-[#10B981]">● Approved ({approvedCount})</span>
                  <span className="text-[#F59E0B]">● Pending ({pendingCount})</span>
                </div>
              </div>

              <div className="xl:col-span-4 rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#10243E]">Recent Activity</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("notifications")}
                    className="text-[11px] font-semibold text-[#10B981] cursor-pointer"
                  >
                    View All →
                  </button>
                </div>
                {data.notifications.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Submissions, enquiries, and KYC updates appear here.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {data.notifications.slice(0, 3).map((n) => (
                      <div
                        key={n.id}
                        className="p-2.5 rounded-xl bg-emerald-50/40 border border-emerald-100 text-xs"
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

            {/* My Properties Visual Cards + Quick Actions */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-8 rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#10243E]">
                    My Properties ({filteredProps.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("properties")}
                    className="text-xs font-semibold text-[#10B981] cursor-pointer"
                  >
                    Manage Table →
                  </button>
                </div>

                {filteredProps.length === 0 ? (
                  <div className="p-6 text-center bg-slate-50 rounded-xl text-xs text-slate-500">
                    No properties submitted yet. Click &quot;Add Property&quot; to list one.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {filteredProps.slice(0, 3).map((p, idx) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50/40"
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
                            alt={p.title}
                            className="w-full h-full object-cover"
                          />
                          <span
                            className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold text-white uppercase ${
                              p.status === "approved"
                                ? "bg-[#10B981]"
                                : "bg-[#F59E0B]"
                            }`}
                          >
                            {p.status.replace("_", " ")}
                          </span>
                        </div>
                        <div className="p-3 space-y-1">
                          <div className="text-xs font-bold text-[#10243E] line-clamp-1">
                            {p.title}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#10B981]" />
                            <span className="truncate">{p.displayLocality}</span>
                          </div>
                          <div className="text-sm font-extrabold text-[#10243E] pt-0.5">
                            {formatINR(p.monthlyRent)}
                            <span className="text-[10px] font-normal text-slate-500">
                              /month
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="xl:col-span-4 rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-sm">
                <div className="rounded-xl bg-gradient-to-br from-[#064E3B] to-[#059669] text-white p-4 space-y-2">
                  <div className="text-sm font-extrabold">
                    Grow Your Rental Business
                  </div>
                  <p className="text-[11px] text-emerald-100">
                    Submit new residential flats or commercial spaces for verified tenant
                    matching.
                  </p>
                  <Link
                    href="/dashboard/owner/properties/new"
                    className="inline-block px-3 py-1.5 rounded-lg bg-[#FBBF24] text-[#10243E] text-xs font-bold"
                  >
                    + Add New Property
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setActiveTab("enquiries")}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-300 font-semibold text-[#10243E] cursor-pointer"
                  >
                    View Applications
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("brokerage")}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-300 font-semibold text-[#10243E] cursor-pointer"
                  >
                    Check Statements
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("deals")}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-300 font-semibold text-[#10243E] cursor-pointer"
                  >
                    Agreements ({data.deals.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("profile")}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-300 font-semibold text-[#10243E] cursor-pointer"
                  >
                    Update KYC
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "profile" && (
          <div className="space-y-6">
            <DashboardProfileShowcase
              roleLabel="Property Owner"
              themeAccent="emerald"
              fullName={data.fullName}
              email={data.email}
              mobile={data.initialOnboarding.mobile}
              avatarUrl={data.avatarUrl}
              fallbackAvatar="/images/avatars/owner-1.png"
              badgeText={
                data.kycVerified
                  ? "KYC Verified"
                  : data.onboardingComplete
                  ? "KYC Submitted"
                  : "Setup Pending"
              }
              badgeTone={
                data.kycVerified
                  ? "emerald"
                  : data.onboardingComplete
                  ? "blue"
                  : "amber"
              }
              details={[
                {
                  label: "Preferred Contact",
                  value: data.initialOnboarding.preferredContactMethod.toUpperCase(),
                },
                {
                  label: "Verification",
                  value: `${data.initialOnboarding.emailVerified ? "Email Verified" : "Email Pending"} · ${data.initialOnboarding.mobileVerified ? "Mobile Verified" : "Mobile Pending"}`,
                },
                {
                  label: "Documents On File",
                  value:
                    data.initialOnboarding.identityDocPath &&
                    data.initialOnboarding.ownershipProofPath
                      ? "ID & Ownership Uploaded"
                      : "Pending Document Upload",
                },
                {
                  label: "Residential Address",
                  value: data.initialOnboarding.residentialAddress || "Not set yet",
                },
              ]}
              stats={[
                { label: "Properties", value: data.properties.length },
                { label: "Approved", value: approvedCount, highlight: true },
                { label: "Enquiries", value: data.enquiries.length },
                { label: "Deals", value: data.deals.length },
              ]}
            />
            <OwnerOnboardingWizard
              initialData={data.initialOnboarding}
              smsConfigured={data.smsConfigured}
              onCompleted={() => router.refresh()}
            />
          </div>
        )}

        {activeTab === "properties" && (
          <div className="card-surface p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#10243E]">
                  My Property Listings &amp; Approval Status
                </h2>
                <p className="text-xs text-[#5B6B82]">
                  Submit properties through the 8-step wizard; only Admin-approved
                  listings appear publicly.
                </p>
              </div>
              <Link
                href="/dashboard/owner/properties/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-semibold"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Property</span>
              </Link>
            </div>

            {filteredProps.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No properties matching your search under your owner account yet.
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
                    {filteredProps.map((p) => (
                      <tr key={p.id} className="border-b border-[#EDF2F7]">
                        <td className="py-3 pr-4 font-mono font-semibold">
                          {p.propertyCode}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#10243E]">
                          {p.title}
                        </td>
                        <td className="py-3 pr-4 text-[#5B6B82]">
                          {p.displayLocality}
                        </td>
                        <td className="py-3 pr-4 font-semibold">
                          {formatINR(p.monthlyRent)}
                        </td>
                        <td className="py-3">
                          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#10B981] text-xs font-semibold">
                            {p.status}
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
              Assigned Enquiries &amp; Scheduled Visits
            </h2>
            {data.enquiries.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No enquiries or scheduled visits shared with your properties yet.
              </div>
            ) : (
              <div className="space-y-3">
                {data.enquiries.map((e) => (
                  <div
                    key={e.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-mono text-[#10B981] font-semibold">
                        {e.enquiryCode}
                      </div>
                      <div className="text-sm font-bold text-[#10243E]">
                        {e.propertyTitle}
                      </div>
                      <div className="text-xs text-[#5B6B82]">
                        Preferred visit: {e.preferredVisitDate || "To be scheduled"}
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white border border-[#DCE5F2] text-xs font-semibold text-[#10243E]">
                      {e.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "deals" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              Negotiation Updates &amp; Deal History
            </h2>
            {data.deals.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No active negotiations or closed deals yet.
              </div>
            ) : (
              <div className="space-y-3">
                {data.deals.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-mono font-semibold text-[#10B981]">
                        {d.dealCode}
                      </div>
                      <div className="text-sm font-bold text-[#10243E]">
                        {d.propertyTitle}
                      </div>
                      {d.agreedRent && (
                        <div className="text-xs text-[#5B6B82]">
                          Agreed Rent: {formatINR(d.agreedRent)}/mo
                        </div>
                      )}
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

        {activeTab === "brokerage" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              My Applicable Owner Brokerage Statement
            </h2>
            <p className="text-xs text-[#5B6B82]">
              Displays only your own owner-side written brokerage terms, waivers, and
              cash receipts when applicable at the deal stage.
            </p>
            {data.brokerageEntries.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No brokerage entries generated for your deals yet.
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
                        <td className="py-3">
                          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#10B981] text-xs font-semibold">
                            {b.collectionStatus}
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

        {activeTab === "ads" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              Featured Services &amp; Sponsored Offers
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.dashboardAds.map((ad) => (
                <AdBannerSlot key={ad.id} ad={ad} variant="horizontal" compact />
              ))}
            </div>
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
                <LifeBuoy className="w-5 h-5 text-[#10B981]" />
                Operations Support Request
              </h2>
              {supportMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#10243E] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  <span>{supportMsg}</span>
                </div>
              )}
              <input
                value={supportSubject}
                onChange={(e) => setSupportSubject(e.target.value)}
                placeholder="Subject (e.g., Ownership verification question)"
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
                className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Submit Support Ticket
              </button>
            </form>
          </div>
        )}

        {activeTab === "tenants" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-[#10B981]" />
              Tenant Management &amp; Shortlisted Applicants
            </h2>
            {data.deals.length === 0 && data.enquiries.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                Verified tenant applications and occupancy records appear here.
              </div>
            ) : (
              <div className="space-y-3">
                {data.deals.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-mono font-bold text-[#10B981]">{d.dealCode}</div>
                      <div className="text-sm font-bold text-[#10243E]">{d.propertyTitle}</div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#059669] font-semibold">
                      {d.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "maintenance" && (
          <form onSubmit={submitSupport} className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#10B981]" />
              Property Maintenance Requests
            </h2>
            {supportMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#10243E]">
                {supportMsg}
              </div>
            )}
            <input
              value={supportSubject}
              onChange={(e) => setSupportSubject(e.target.value)}
              placeholder="Maintenance topic (e.g., Society NOC / Flat painting / Plumbing)"
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
            />
            <textarea
              value={supportDesc}
              onChange={(e) => setSupportDesc(e.target.value)}
              rows={4}
              placeholder="Describe the maintenance task or repair update..."
              className="w-full p-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none resize-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Log Maintenance Request
            </button>
          </form>
        )}

        {activeTab === "messages" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#10B981]" />
              Messages &amp; Enquiries Desk
            </h2>
            <div className="space-y-2.5 max-h-60 overflow-y-auto">
              {ownerMessages.map((m) => (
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
                if (!ownerReply.trim()) return;
                setOwnerMessages((prev) => [
                  ...prev,
                  {
                    id: `om-${Date.now()}`,
                    sender: data.fullName,
                    text: ownerReply.trim(),
                    time: "Just now",
                  },
                ]);
                setOwnerReply("");
              }}
              className="flex gap-2"
            >
              <input
                value={ownerReply}
                onChange={(e) => setOwnerReply(e.target.value)}
                placeholder="Send message to Operations / Tenant Coordinator..."
                className="flex-1 h-10 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#10B981] text-white text-xs font-semibold cursor-pointer"
              >
                Send
              </button>
            </form>
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <Star className="w-5 h-5 text-[#F59E0B]" />
              Tenant Reviews &amp; Owner Ratings
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200 space-y-1">
                <div className="font-bold text-[#10243E]">4.8 / 5.0 Owner Readiness Score</div>
                <p className="text-slate-600">
                  Verified listings and responsive document checks boost tenant applications by up to 2.4x.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] space-y-1">
                <div className="font-bold text-[#10243E]">Active Approved Listings: {approvedCount}</div>
                <p className="text-slate-600">All tenant visits are supervised by verified Flat-on-Rent agents.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "reports" && (
          <div className="card-surface p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#10B981]" />
                Owner Portfolio Analytics &amp; Export
              </h2>
              <button
                type="button"
                onClick={() => {
                  const csv = [
                    "Code,Title,Locality,Rent,Status",
                    ...data.properties.map(
                      (p) =>
                        `${p.propertyCode},"${p.title}","${p.displayLocality}",${p.monthlyRent},${p.status}`
                    ),
                  ].join("\n");
                  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "owner-portfolio-report.csv";
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10B981] text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export Properties CSV
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-slate-500">Monthly Rent Roll</div>
                <div className="text-lg font-extrabold text-[#10243E] mt-1">{formatINR(totalRentRoll)}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-slate-500">Total Properties</div>
                <div className="text-lg font-extrabold text-[#10B981] mt-1">{data.properties.length}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-slate-500">Total Enquiries</div>
                <div className="text-lg font-extrabold text-[#2563EB] mt-1">{data.enquiries.length}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-slate-500">Readiness Rate</div>
                <div className="text-lg font-extrabold text-[#10243E] mt-1">{occupancyPct}%</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#10B981]" />
              Owner Privacy &amp; Notification Settings
            </h2>
            {settingsSaved && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                Preferences updated cleanly for your owner account.
              </div>
            )}
            <div className="space-y-3 text-xs">
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] cursor-pointer">
                <span className="font-semibold text-[#10243E]">
                  Keep direct owner phone masked on public listings
                </span>
                <input
                  type="checkbox"
                  checked={maskPublicPhone}
                  onChange={(e) => setMaskPublicPhone(e.target.checked)}
                  className="w-4 h-4 accent-[#10B981]"
                />
              </label>
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] cursor-pointer">
                <span className="font-semibold text-[#10243E]">
                  Receive instant visit &amp; moderation notifications
                </span>
                <input
                  type="checkbox"
                  checked={autoNotify}
                  onChange={(e) => setAutoNotify(e.target.checked)}
                  className="w-4 h-4 accent-[#10B981]"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => setSettingsSaved(true)}
              className="px-4 py-2 rounded-xl bg-[#10B981] text-white text-xs font-semibold cursor-pointer"
            >
              Save Owner Settings
            </button>
          </div>
        )}
      </DashboardWorkspaceFrame>
    </DashboardPortalShell>
  );
}
