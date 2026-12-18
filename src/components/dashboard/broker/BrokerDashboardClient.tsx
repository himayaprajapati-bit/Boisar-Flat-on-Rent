"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  LogOut,
  Plus,
  ShieldAlert,
} from "lucide-react";
import {
  BrokerInitialData,
  BrokerOnboardingWizard,
} from "./BrokerOnboardingWizard";
import { BrokerSubscriptionAndAdsPanel } from "./BrokerSubscriptionAndAdsPanel";
import { DashboardProfileShowcase } from "@/components/dashboard/DashboardProfileShowcase";
import { DashboardWorkspaceFrame } from "@/components/dashboard/DashboardWorkspaceFrame";
import { AdvertisementItem, DashboardAdOrientation } from "@/lib/data/ad-helpers";
import { TaxonomyLocation } from "@/lib/data/taxonomies";
import { formatDateIN, formatINR } from "@/lib/utils";

type BrokerTab =
  | "overview"
  | "profile"
  | "listings"
  | "subscription_ads"
  | "enquiries"
  | "tasks"
  | "notifications";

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

const TABS: { id: BrokerTab; label: string; icon: typeof Briefcase }[] = [
  { id: "overview", label: "Overview", icon: ClipboardList },
  { id: "profile", label: "Broker Profile", icon: Briefcase },
  { id: "listings", label: "My Listings", icon: Building2 },
  { id: "subscription_ads", label: "Subscription & Ads", icon: Bell },
  { id: "enquiries", label: "Authorized Enquiries", icon: Calendar },
  { id: "tasks", label: "Assigned Tasks & History", icon: Activity },
  { id: "notifications", label: "Notifications", icon: Bell },
];

export function BrokerDashboardClient({ data }: { data: BrokerDashboardData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<BrokerTab>("overview");

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F7F9FC] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10243E] text-[#D6A84F] text-xs font-semibold">
                <Briefcase className="w-3.5 h-3.5" />
                Approved Partner Broker
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-[#16A36A] text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Approved
              </span>
            </div>
            <h1 className="text-2xl font-bold text-[#10243E]">
              {data.businessName || data.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-[#5B6B82]">
              {data.fullName} · {data.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/broker/properties/new"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Add Property</span>
            </Link>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#10243E] hover:bg-[#1A3356] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>

        {/* Personal Profile Showcase */}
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
          onEditProfile={() => setActiveTab("profile")}
        />

        <DashboardWorkspaceFrame
          ads={data.dashboardAds}
          orientation={data.dashboardAdOrientation}
        >
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#2563EB] text-white border-[#2563EB]"
                    : "bg-white text-[#10243E] border-[#E6ECF5] hover:border-[#2563EB]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="card-surface p-5">
                <div className="text-xs text-[#5B6B82]">My Submitted Listings</div>
                <div className="text-2xl font-bold text-[#10243E] mt-1">
                  {data.listings.length}
                </div>
              </div>
              <div className="card-surface p-5">
                <div className="text-xs text-[#5B6B82]">Authorized Enquiries</div>
                <div className="text-2xl font-bold text-[#2563EB] mt-1">
                  {data.enquiries.length}
                </div>
              </div>
              <div className="card-surface p-5">
                <div className="text-xs text-[#5B6B82]">Unread Alerts</div>
                <div className="text-2xl font-bold text-[#10243E] mt-1">
                  {data.notifications.length}
                </div>
              </div>
            </div>

            <div className="card-surface p-6 border-l-4 border-l-[#D6A84F] flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[#D6A84F] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-[#5B6B82] space-y-1">
                <div className="font-bold text-[#10243E]">
                  Scoped Broker Data Isolation Active
                </div>
                <p>
                  You can view and manage only your own submitted listings, authorized
                  enquiries, and assigned tasks. Full owner/tenant databases, brokerage
                  policy settings, global deals, and bulk exports remain strictly
                  restricted.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "profile" && (
          <BrokerOnboardingWizard
            initialData={data.initialOnboarding}
            locations={data.locations}
            dbConnected={data.dbConnected}
            onSaved={() => router.refresh()}
          />
        )}

        {activeTab === "listings" && (
          <div className="card-surface p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#10243E]">
                My Submitted Listings &amp; Approval Status
              </h2>
              <Link
                href="/dashboard/broker/properties/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold"
              >
                <Plus className="w-4 h-4" />
                <span>Submit New Listing</span>
              </Link>
            </div>
            {data.listings.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No broker listings submitted yet. Click &ldquo;Submit New Listing&rdquo;
                above to open the 8-step Property Submission Wizard.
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
                    {data.listings.map((l) => (
                      <tr key={l.id} className="border-b border-[#EDF2F7]">
                        <td className="py-3 pr-4 font-mono font-semibold">
                          {l.propertyCode}
                        </td>
                        <td className="py-3 pr-4 font-medium">{l.title}</td>
                        <td className="py-3 pr-4 text-[#5B6B82]">{l.displayLocality}</td>
                        <td className="py-3 pr-4">{formatINR(l.monthlyRent)}</td>
                        <td className="py-3">
                          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-semibold">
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
                      <div className="text-xs font-mono text-[#2563EB]">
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

        {activeTab === "subscription_ads" && <BrokerSubscriptionAndAdsPanel />}

        {activeTab === "tasks" && (
          <div className="card-surface p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#10243E]">
              Assigned Tasks, Visit Schedule &amp; Activity History
            </h2>
            <p className="text-sm text-[#5B6B82]">
              No assigned coordination tasks or scheduled site visits at the moment.
            </p>
          </div>
        )}

        {activeTab === "notifications" && (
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
        )}
        </DashboardWorkspaceFrame>
      </div>
    </div>
  );
}
