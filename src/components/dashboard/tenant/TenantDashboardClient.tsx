"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Bookmark,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Edit3,
  FileText,
  Home,
  IndianRupee,
  LifeBuoy,
  LogOut,
  Plus,
  Search,
  Sparkles,
  Trash2,
  User,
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
import { AdvertisementItem, DashboardAdOrientation } from "@/lib/data/ad-helpers";
import { formatDateIN, formatINR } from "@/lib/utils";

type TenantTab =
  | "overview"
  | "profile"
  | "requirements"
  | "matches"
  | "saved"
  | "enquiries"
  | "deals"
  | "brokerage"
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

const TABS: { id: TenantTab; label: string; icon: typeof Home }[] = [
  { id: "overview", label: "Overview", icon: ClipboardList },
  { id: "profile", label: "Profile", icon: User },
  { id: "requirements", label: "My Requirements", icon: Search },
  { id: "matches", label: "Matched & Waitlist", icon: Sparkles },
  { id: "saved", label: "Saved Properties", icon: Bookmark },
  { id: "enquiries", label: "Enquiries & Visits", icon: Calendar },
  { id: "deals", label: "Deal Status", icon: FileText },
  { id: "brokerage", label: "Brokerage Statement", icon: IndianRupee },
  { id: "notifications", label: "Notifications & Support", icon: Bell },
];

export function TenantDashboardClient({ data }: { data: TenantDashboardData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TenantTab>("overview");
  const [showWizard, setShowWizard] = useState(data.requirements.length === 0);
  const [editingReq, setEditingReq] = useState<SavedRequirementItem | null>(null);
  const [supportSubject, setSupportSubject] = useState("");
  const [supportDesc, setSupportDesc] = useState("");
  const [supportMsg, setSupportMsg] = useState<string | null>(null);
  const [matchingBusy, setMatchingBusy] = useState(false);
  const [matchStatusMsg, setMatchStatusMsg] = useState<string | null>(null);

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
        if (res.ok) {
          total += Number(json.matchCount || 0);
        }
      }
      setMatchStatusMsg(
        total > 0
          ? `Matching complete: found ${total} genuine approved match(es).`
          : "Matching complete: no genuine approved matches found right now. Your waitlist remains active."
      );
      router.refresh();
    } finally {
      setMatchingBusy(false);
    }
  }

  async function deleteRequirement(id: string) {
    const res = await fetch(`/api/tenant/requirements?id=${encodeURIComponent(id)}`, {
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
      setSupportMsg("Enter a subject and at least 10 characters of detail.");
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
  }

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F7F9FC] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10243E] text-[#D6A84F] text-xs font-semibold">
              <Home className="w-3.5 h-3.5" />
              Tenant Dashboard
            </span>
            <h1 className="text-2xl font-bold text-[#10243E]">
              Welcome, {data.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-[#5B6B82]">{data.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/properties"
              className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold"
            >
              Browse Properties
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
            Local tenant store could not be loaded. Refresh the page to continue.
          </div>
        )}

        {/* Personal Profile Showcase */}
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
              label: "Household & Members",
              value: `${data.initialProfile.familyComposition} (${data.initialProfile.adultsCount} Adults, ${data.initialProfile.childrenCount} Children)`,
            },
          ]}
          stats={[
            { label: "Requirements", value: data.requirements.length },
            { label: "Matches", value: data.matches.length, highlight: true },
            { label: "Shortlisted", value: data.savedProperties.length },
            { label: "Enquiries", value: data.enquiries.length },
          ]}
          onEditProfile={() => setActiveTab("profile")}
        />

        <DashboardWorkspaceFrame
          ads={data.dashboardAds}
          orientation={data.dashboardAdOrientation}
        >
        {/* Tabs */}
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

        {/* Overview */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="card-surface p-5">
                <div className="text-xs text-[#5B6B82]">Saved Requirements</div>
                <div className="text-2xl font-bold text-[#10243E] mt-1">
                  {data.requirements.length}
                </div>
              </div>
              <div className="card-surface p-5">
                <div className="text-xs text-[#5B6B82]">Genuine Matches</div>
                <div className="text-2xl font-bold text-[#16A36A] mt-1">
                  {data.matches.length}
                </div>
              </div>
              <div className="card-surface p-5">
                <div className="text-xs text-[#5B6B82]">Saved Properties</div>
                <div className="text-2xl font-bold text-[#2563EB] mt-1">
                  {data.savedProperties.length}
                </div>
              </div>
              <div className="card-surface p-5">
                <div className="text-xs text-[#5B6B82]">My Enquiries</div>
                <div className="text-2xl font-bold text-[#10243E] mt-1">
                  {data.enquiries.length}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="card-surface p-6 space-y-3">
                <h2 className="text-base font-bold text-[#10243E]">
                  Complete Your Tenant Profile
                </h2>
                <p className="text-xs sm:text-sm text-[#5B6B82]">
                  Keep your occupation, family composition, and preferred contact method
                  updated for faster owner &amp; operations screening.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("profile")}
                  className="px-4 py-2 rounded-xl bg-[#10243E] text-white text-xs font-semibold cursor-pointer"
                >
                  Edit Profile
                </button>
              </div>

              <div className="card-surface p-6 space-y-3">
                <h2 className="text-base font-bold text-[#10243E]">
                  Register Your Rental Requirement
                </h2>
                <p className="text-xs sm:text-sm text-[#5B6B82]">
                  Specify multiple preferred localities, rent range, furnishing, and
                  move-in date to receive honest matches and waitlist alerts.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("requirements");
                    setShowWizard(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                >
                  Open Requirement Wizard
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Profile */}
        {activeTab === "profile" && (
          <TenantProfileForm
            initialData={data.initialProfile}
            onSaved={() => router.refresh()}
          />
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
            {data.matches.length === 0 ? (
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
                {data.matches.map((m) => (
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
            {data.savedProperties.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                You haven&apos;t bookmarked any properties yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.savedProperties.map((s) => (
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

        {/* Notifications & Support */}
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
                Tenant Support Desk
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
                placeholder="Subject (e.g., Site visit reschedule request)"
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
        </DashboardWorkspaceFrame>
      </div>
    </div>
  );
}
