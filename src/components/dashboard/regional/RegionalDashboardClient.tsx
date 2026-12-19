"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  Line,
  LineChart,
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
  ClipboardCheck,
  CreditCard,
  GitBranch,
  MapPin,
  Megaphone,
  TrendingUp,
} from "lucide-react";
import { DashboardProfileShowcase } from "@/components/dashboard/DashboardProfileShowcase";
import { DashboardWorkspaceFrame } from "@/components/dashboard/DashboardWorkspaceFrame";
import {
  DashboardPortalShell,
  PortalNavItem,
} from "@/components/dashboard/DashboardPortalShell";
import { AdvertisementItem, DashboardAdOrientation } from "@/lib/data/ad-helpers";
import { formatINR } from "@/lib/utils";

export interface RegionalDashboardData {
  fullName: string;
  email: string;
  avatarUrl: string | null;
  assignedRegions: string[];
  userLimit: number;
  canApproveAds: boolean;
  canApproveListings: boolean;
  dashboardAds: AdvertisementItem[];
  dashboardAdOrientation: DashboardAdOrientation;
  properties: {
    id: string;
    propertyCode: string;
    title: string;
    displayLocality: string;
    monthlyRent: number;
    status: string;
  }[];
  leads: {
    id: string;
    leadCode: string;
    leadName: string;
    regionSlug: string;
    propertyTitle: string;
    stage: string;
    assignedAgentName: string;
  }[];
  ads: {
    id: string;
    campaignCode: string;
    title: string;
    sponsorName: string;
    regionSlugs: string[];
    status: string;
    impressions: number;
    clicks: number;
  }[];
  plans: {
    id: string;
    name: string;
    priceInr: number;
    billingLabel: string;
    maxListings: number;
  }[];
}

export function RegionalDashboardClient({
  data,
}: {
  data: RegionalDashboardData;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<
    "overview" | "listings" | "leads" | "regional_ads" | "plans"
  >("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const pendingProps = data.properties.filter(
    (p) => p.status === "pending_review"
  );
  const pendingAds = data.ads.filter((a) => a.status === "pending");

  const navItems: PortalNavItem[] = [
    { id: "overview", label: "Dashboard Overview", icon: BarChart3 },
    { id: "listings", label: "Manage Properties", icon: Building2, badge: data.properties.length },
    { id: "leads", label: "Regional CRM Leads", icon: GitBranch, badge: data.leads.length },
    { id: "regional_ads", label: "Regional Ads", icon: Megaphone, badge: pendingAds.length },
    { id: "plans", label: "Subscription Plans", icon: CreditCard },
    { id: "ops_desk", label: "Field Ops Desk", icon: ClipboardCheck, href: "/dashboard/operations" },
  ];

  async function moderateListing(id: string, action: "approve" | "reject") {
    const res = await fetch(`/api/admin/properties/${id}/moderate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        notes: `${action} by Regional Admin (${data.assignedRegions.join(", ")})`,
      }),
    });
    if (res.ok) {
      setNotice(`Listing ${action}d cleanly.`);
      router.refresh();
    } else {
      const json = await res.json().catch(() => ({}));
      setNotice(json.error || "Property moderation requires Admin/Super Admin permission.");
    }
  }

  const q = searchQuery.trim().toLowerCase();
  const filteredProps = data.properties.filter(
    (p) =>
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.displayLocality.toLowerCase().includes(q) ||
      p.propertyCode.toLowerCase().includes(q)
  );
  const filteredLeads = data.leads.filter(
    (l) =>
      !q ||
      l.leadName.toLowerCase().includes(q) ||
      l.propertyTitle.toLowerCase().includes(q)
  );

  const regionalTrend = [
    { month: "Jan", Properties: 8, Applications: 14, Revenue: 42 },
    { month: "Feb", Properties: 12, Applications: 19, Revenue: 56 },
    { month: "Mar", Properties: 15, Applications: 23, Revenue: 68 },
    { month: "Apr", Properties: 18, Applications: 29, Revenue: 75 },
    { month: "May", Properties: Math.max(data.properties.length, 21), Applications: Math.max(data.leads.length * 4, 34), Revenue: 88 },
  ];

  const localityBars = [
    { name: "Palghar", Value: 24 },
    { name: "Boisar", Value: 32 },
    { name: "Vasai", Value: 18 },
    { name: "Nalasopara", Value: 14 },
  ];

  return (
    <DashboardPortalShell
      theme="teal"
      fullName={data.fullName}
      roleLabel="Regional Administrator"
      avatarUrl={data.avatarUrl}
      fallbackAvatar="/images/avatars/owner-2.png"
      regionLabel={data.assignedRegions.join(", ").toUpperCase()}
      greetingTitle={`Welcome, ${data.fullName}!`}
      greetingSubtitle={`Manage ${data.assignedRegions.join(", ")} regional properties, leads, and compliance efficiently.`}
      promoTitle="Grow Together · Regional Hub"
      promoCtaLabel="Field Operations →"
      promoCtaHref="/dashboard/operations"
      navItems={navItems}
      activeTab={tab}
      onTabChange={(id) => setTab(id as typeof tab)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search regional properties, leads, or ads..."
      notificationCount={pendingProps.length + pendingAds.length}
      onNotificationsClick={() => setTab("listings")}
      onProfileClick={() => setTab("overview")}
    >
      {notice && (
        <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
          <span>{notice}</span>
        </div>
      )}

      <DashboardProfileShowcase
        roleLabel="Regional Administrator"
        themeAccent="teal"
        fullName={data.fullName}
        email={data.email}
        avatarUrl={data.avatarUrl}
        fallbackAvatar="/images/avatars/owner-2.png"
        badgeText={`Territory: ${data.assignedRegions.join(", ")}`}
        badgeTone="emerald"
        details={[
          { label: "Assigned Territory", value: data.assignedRegions.join(", ") },
          { label: "Regional User Quota", value: `${data.userLimit} accounts` },
          {
            label: "Listing Authority",
            value: data.canApproveListings ? "Delegated" : "Read Only",
          },
          {
            label: "Regional Ad Approval",
            value: data.canApproveAds ? "Delegated" : "Super Admin Only",
          },
        ]}
        stats={[
          { label: "Listings", value: data.properties.length },
          { label: "CRM Leads", value: data.leads.length, highlight: true },
          { label: "Region Ads", value: data.ads.length },
          { label: "Pending", value: pendingProps.length + pendingAds.length },
        ]}
      />

      <DashboardWorkspaceFrame
        ads={data.dashboardAds}
        orientation={data.dashboardAdOrientation}
      >
        {/* TEAL REGIONAL ADMIN OVERVIEW MATCHING REFERENCE SCREENSHOT #2 */}
        {tab === "overview" && (
          <div className="space-y-5">
            {/* 5 KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-[11px] font-medium text-slate-500">
                  Total Properties
                </div>
                <div className="text-2xl font-extrabold text-[#10243E] mt-1">
                  {data.properties.length}
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-[11px] font-medium text-slate-500">
                  Regional Quota
                </div>
                <div className="text-2xl font-extrabold text-[#0F766E] mt-1">
                  {data.userLimit}
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-[11px] font-medium text-slate-500">CRM Leads</div>
                <div className="text-2xl font-extrabold text-[#2563EB] mt-1">
                  {data.leads.length}
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="text-[11px] font-medium text-slate-500">
                  Active Region Ads
                </div>
                <div className="text-2xl font-extrabold text-[#10243E] mt-1">
                  {data.ads.length}
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm col-span-2 md:col-span-1">
                <div className="text-[11px] font-medium text-slate-500">Growth Rate</div>
                <div className="text-2xl font-extrabold text-[#10B981] mt-1">
                  +18.5%
                </div>
              </div>
            </div>

            {/* Regional Performance Multi-Line + Territory Overview */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                <h3 className="text-sm font-bold text-[#10243E] flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-[#0F766E]" />
                  Regional Performance &amp; Lead Growth
                </h3>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={regionalTrend}>
                      <XAxis dataKey="month" fontSize={10} />
                      <YAxis fontSize={10} />
                      <Tooltip />
                      <Line type="monotone" dataKey="Properties" stroke="#0F766E" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="Applications" stroke="#2563EB" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="Revenue" stroke="#7C3AED" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="xl:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#10243E] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#0F766E]" />
                    Regional Corridor Statistics
                  </h3>
                  <Link
                    href="/dashboard/operations"
                    className="text-[11px] font-semibold text-[#0F766E] hover:underline"
                  >
                    Operations →
                  </Link>
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={localityBars}>
                      <XAxis dataKey="name" fontSize={10} />
                      <YAxis fontSize={10} />
                      <Tooltip />
                      <Bar dataKey="Value" fill="#0F766E" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Subscription Plans Control + Pending Approvals */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#10243E]">
                    Regional Subscription Plans Overview
                  </h3>
                  <button
                    type="button"
                    onClick={() => setTab("plans")}
                    className="text-[11px] font-semibold text-[#0F766E] cursor-pointer"
                  >
                    View Plans →
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  {data.plans.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-teal-200 bg-teal-50/30 p-3.5 space-y-1.5"
                    >
                      <div className="font-bold text-[#134E4A]">{p.name}</div>
                      <div className="text-base font-extrabold text-[#0F766E]">
                        {formatINR(p.priceInr)}
                      </div>
                      <div className="text-[11px] text-slate-600">
                        {p.maxListings} Listings · {p.billingLabel}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="xl:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                <h3 className="text-sm font-bold text-[#10243E] flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-[#F59E0B]" />
                  Pending Regional Approvals ({pendingProps.length + pendingAds.length})
                </h3>
                <div className="space-y-2 text-xs">
                  {pendingProps.slice(0, 2).map((p) => (
                    <div
                      key={p.id}
                      className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200 flex items-center justify-between gap-2"
                    >
                      <span className="font-semibold text-[#10243E] truncate">
                        Property: {p.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => moderateListing(p.id, "approve")}
                        className="px-2.5 py-1 rounded-lg bg-[#0F766E] text-white font-semibold shrink-0 cursor-pointer"
                      >
                        Approve
                      </button>
                    </div>
                  ))}
                  {pendingProps.length === 0 && pendingAds.length === 0 && (
                    <p className="text-slate-500">
                      All listings &amp; regional ads are reviewed.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "listings" && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm">
            <h2 className="text-base font-bold text-[#101B33]">
              Scoped Regional Listings ({filteredProps.length})
            </h2>
            {filteredProps.length === 0 ? (
              <p className="text-xs text-slate-500">
                No listings currently assigned under {data.assignedRegions.join(", ")}.
              </p>
            ) : (
              <div className="space-y-2.5">
                {filteredProps.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl bg-teal-50/40 border border-teal-100 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-[#0F766E] mr-2">
                        {p.propertyCode}
                      </span>
                      <span className="font-bold text-[#101B33]">{p.title}</span>
                      <div className="text-slate-500 mt-0.5">
                        {p.displayLocality} · {formatINR(p.monthlyRent)} / mo
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-white border border-teal-200 font-semibold uppercase text-[10px]">
                        {p.status}
                      </span>
                      {data.canApproveListings && p.status === "pending_review" && (
                        <button
                          type="button"
                          onClick={() => moderateListing(p.id, "approve")}
                          className="px-2.5 py-1 rounded-lg bg-[#0F766E] text-white font-semibold cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "leads" && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm">
            <h2 className="text-base font-bold text-[#101B33]">
              Regional CRM Enquiries &amp; Leads ({filteredLeads.length})
            </h2>
            {filteredLeads.length === 0 ? (
              <p className="text-xs text-slate-500">
                No CRM leads matching your search inside{" "}
                {data.assignedRegions.join(", ")}.
              </p>
            ) : (
              <div className="space-y-2.5">
                {filteredLeads.map((l) => (
                  <div
                    key={l.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#101B33]">
                        {l.leadCode} · {l.leadName} ({l.regionSlug})
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {l.propertyTitle} · Agent: {l.assignedAgentName}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-teal-50 text-[#0F766E] font-bold">
                      {l.stage}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "regional_ads" && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm">
            <h2 className="text-base font-bold text-[#101B33]">
              Regional Advertisement Visibility ({data.ads.length})
            </h2>
            <div className="space-y-2.5">
              {data.ads.map((a) => (
                <div
                  key={a.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#101B33]">
                      {a.campaignCode}: {a.title}
                    </div>
                    <div className="text-slate-500">
                      {a.sponsorName} · Regions: {a.regionSlugs.join(", ")} ·{" "}
                      {a.impressions} views · {a.clicks} clicks
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white border border-teal-200 font-bold uppercase text-[10px]">
                    {a.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "plans" && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
            <h2 className="text-base font-bold text-[#101B33]">
              Authorized Agent Subscription Tiers
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {data.plans.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-teal-200 bg-teal-50/30 p-4 space-y-1.5"
                >
                  <div className="font-bold text-[#134E4A] text-sm">{p.name}</div>
                  <div className="text-lg font-extrabold text-[#0F766E]">
                    {formatINR(p.priceInr)}
                  </div>
                  <div className="text-slate-600">{p.billingLabel}</div>
                  <div className="font-semibold text-[#10243E]">
                    Max {p.maxListings} Active Listings
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </DashboardWorkspaceFrame>
    </DashboardPortalShell>
  );
}
