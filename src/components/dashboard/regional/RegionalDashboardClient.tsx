"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, GitBranch, LogOut, MapPin, Megaphone } from "lucide-react";
import { DashboardProfileShowcase } from "@/components/dashboard/DashboardProfileShowcase";
import { DashboardWorkspaceFrame } from "@/components/dashboard/DashboardWorkspaceFrame";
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
}

export function RegionalDashboardClient({
  data,
}: {
  data: RegionalDashboardData;
}) {
  const [tab, setTab] = useState<"listings" | "leads" | "regional_ads">("listings");

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F8FAFC] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-2xl bg-white border border-teal-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#134E4A] text-teal-100 text-xs font-semibold">
              <MapPin className="w-3.5 h-3.5" />
              Teal Theme · Regional Admin Operations Desk
            </span>
            <h1 className="text-2xl font-bold text-[#101B33]">
              Regional Command: {data.assignedRegions.join(", ").toUpperCase()}
            </h1>
            <p className="text-xs text-slate-500">
              {data.fullName} · {data.email} · Strictly Isolated to Assigned Territory
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/operations"
              className="px-4 py-2 rounded-xl border border-teal-200 bg-teal-50 text-[#0F766E] text-xs font-semibold"
            >
              Field Operations Desk
            </Link>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#134E4A] text-white text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </form>
          </div>
        </div>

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
            { label: "Regional Leads", value: data.leads.length, highlight: true },
            { label: "Region Ads", value: data.ads.length },
            { label: "User Limit", value: data.userLimit },
          ]}
        />

        <DashboardWorkspaceFrame
          ads={data.dashboardAds}
          orientation={data.dashboardAdOrientation}
        >
          <div className="flex flex-wrap gap-2">
            {[
              { id: "listings" as const, label: "Regional Listings", icon: Building2 },
              { id: "leads" as const, label: "Regional CRM Leads", icon: GitBranch },
              { id: "regional_ads" as const, label: "Regional Ad Visibility", icon: Megaphone },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                    tab === t.id
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-white text-[#101B33] border-slate-200"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {tab === "listings" && (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm">
              <h2 className="text-base font-bold text-[#101B33]">
                Scoped Regional Listings ({data.properties.length})
              </h2>
              {data.properties.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No listings currently assigned under {data.assignedRegions.join(", ")}.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {data.properties.map((p) => (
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
                      <span className="px-2.5 py-1 rounded-full bg-white border border-teal-200 font-semibold uppercase text-[10px]">
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "leads" && (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm">
              <h2 className="text-base font-bold text-[#101B33]">
                Regional CRM Enquiries &amp; Leads ({data.leads.length})
              </h2>
              {data.leads.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No CRM leads tracked inside {data.assignedRegions.join(", ")}.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {data.leads.map((l) => (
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
        </DashboardWorkspaceFrame>
      </div>
    </div>
  );
}
