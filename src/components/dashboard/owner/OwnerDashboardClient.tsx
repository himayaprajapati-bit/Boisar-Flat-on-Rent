"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileText,
  IndianRupee,
  LifeBuoy,
  LogOut,
  Plus,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import {
  OwnerInitialData,
  OwnerOnboardingWizard,
} from "./OwnerOnboardingWizard";
import { DashboardProfileShowcase } from "@/components/dashboard/DashboardProfileShowcase";
import { DashboardWorkspaceFrame } from "@/components/dashboard/DashboardWorkspaceFrame";
import { AdvertisementItem, DashboardAdOrientation } from "@/lib/data/ad-helpers";
import { formatDateIN, formatINR } from "@/lib/utils";

type OwnerTab =
  | "overview"
  | "profile"
  | "properties"
  | "enquiries"
  | "deals"
  | "brokerage"
  | "notifications";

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

const TABS: { id: OwnerTab; label: string; icon: typeof Building2 }[] = [
  { id: "overview", label: "Overview", icon: ClipboardList },
  { id: "profile", label: "Profile & KYC", icon: UserCheck },
  { id: "properties", label: "My Properties", icon: Building2 },
  { id: "enquiries", label: "Enquiries & Visits", icon: Calendar },
  { id: "deals", label: "Deals & Terms", icon: FileText },
  { id: "brokerage", label: "Brokerage Statement", icon: IndianRupee },
  { id: "notifications", label: "Notifications & Support", icon: Bell },
];

export function OwnerDashboardClient({ data }: { data: OwnerDashboardData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<OwnerTab>(
    data.onboardingComplete ? "overview" : "profile"
  );
  const [supportSubject, setSupportSubject] = useState("");
  const [supportDesc, setSupportDesc] = useState("");
  const [supportMsg, setSupportMsg] = useState<string | null>(null);

  const pendingCount = data.properties.filter(
    (p) => p.status === "pending_review"
  ).length;
  const approvedCount = data.properties.filter(
    (p) => p.status === "approved"
  ).length;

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
  }

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F7F9FC] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10243E] text-[#D6A84F] text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Property Owner Dashboard
              </span>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  data.kycVerified
                    ? "bg-emerald-50 text-[#16A36A]"
                    : data.onboardingComplete
                    ? "bg-blue-50 text-[#2563EB]"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {data.kycVerified
                  ? "KYC Verified"
                  : data.onboardingComplete
                  ? "KYC Submitted (Pending Verification)"
                  : "Onboarding Incomplete"}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-[#10243E]">
              Welcome, {data.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-[#5B6B82]">{data.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/owner/properties/new"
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

        {!data.dbConnected && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            Local owner store could not be loaded. Refresh the page to continue.
          </div>
        )}

        {/* Personal Profile Showcase */}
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
            { label: "Enquiries", value: data.enquiries.length },
            { label: "Deals", value: data.deals.length },
            {
              label: "Alerts",
              value: data.notifications.filter((n) => !n.readAt).length,
              highlight: true,
            },
          ]}
          onEditProfile={() => setActiveTab("profile")}
        />

        <DashboardWorkspaceFrame
          ads={data.dashboardAds}
          orientation={data.dashboardAdOrientation}
        >
        {/* Navigation Tabs */}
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
                    ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                    : "bg-white text-[#10243E] border-[#E6ECF5] hover:border-[#2563EB]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="card-surface p-5">
                <div className="text-xs text-[#5B6B82]">Total Submitted</div>
                <div className="text-2xl font-bold text-[#10243E] mt-1">
                  {data.properties.length}
                </div>
              </div>
              <div className="card-surface p-5">
                <div className="text-xs text-[#5B6B82]">Approved Live</div>
                <div className="text-2xl font-bold text-[#16A36A] mt-1">
                  {approvedCount}
                </div>
              </div>
              <div className="card-surface p-5">
                <div className="text-xs text-[#5B6B82]">Pending Review</div>
                <div className="text-2xl font-bold text-[#2563EB] mt-1">
                  {pendingCount}
                </div>
              </div>
              <div className="card-surface p-5">
                <div className="text-xs text-[#5B6B82]">Active Enquiries</div>
                <div className="text-2xl font-bold text-[#10243E] mt-1">
                  {data.enquiries.length}
                </div>
              </div>
            </div>

            {!data.onboardingComplete && (
              <div className="card-surface p-6 border-l-4 border-l-[#D6A84F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-[#10243E]">
                    Action Required: Complete Owner KYC &amp; Declarations
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5B6B82] mt-1">
                    Upload your identity document and ownership proof into private storage
                    before submitting rental listings.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("profile")}
                  className="px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-semibold shrink-0 cursor-pointer"
                >
                  Open Onboarding Wizard
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === "profile" && (
          <OwnerOnboardingWizard
            initialData={data.initialOnboarding}
            smsConfigured={data.smsConfigured}
            onCompleted={() => router.refresh()}
          />
        )}

        {activeTab === "properties" && (
          <div className="card-surface p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#10243E]">
                  My Property Listings &amp; Approval Status
                </h2>
                <p className="text-xs text-[#5B6B82]">
                  Submit properties through the 8-step wizard; only Admin-approved listings appear publicly.
                </p>
              </div>
              <Link
                href="/dashboard/owner/properties/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Property</span>
              </Link>
            </div>

            {data.properties.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No properties submitted under your owner account yet.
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
                    {data.properties.map((p) => (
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
                          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-semibold">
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
                      <div className="text-xs font-mono text-[#2563EB] font-semibold">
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
                      <div className="text-xs font-mono font-semibold text-[#2563EB]">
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
                          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-semibold">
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
                <LifeBuoy className="w-5 h-5 text-[#2563EB]" />
                Operations Support Request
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
                placeholder="Subject (e.g., Ownership verification question)"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none focus:border-[#2563EB] focus:bg-white"
              />
              <textarea
                value={supportDesc}
                onChange={(e) => setSupportDesc(e.target.value)}
                rows={4}
                placeholder="Describe your request..."
                className="w-full p-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none focus:border-[#2563EB] focus:bg-white resize-none"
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
        </DashboardWorkspaceFrame>
      </div>
    </div>
  );
}
