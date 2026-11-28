"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Archive,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileSpreadsheet,
  FolderTree,
  IndianRupee,
  LogOut,
  MapPin,
  PauseCircle,
  Plus,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { formatDateIN, formatINR } from "@/lib/utils";
import {
  AdminBrokerageData,
  AdminBrokerageWorkspace,
} from "./AdminBrokerageWorkspace";
import {
  AdminAnalyticsPayload,
  AdminAnalyticsWorkspace,
} from "./AdminAnalyticsWorkspace";
import { AdminReportsWorkspace } from "./AdminReportsWorkspace";
import { AdminBlogRow, AdminBlogWorkspace } from "./AdminBlogWorkspace";

type AdminTab =
  | "analytics"
  | "moderation"
  | "locations"
  | "categories"
  | "brokers"
  | "brokerage"
  | "reports"
  | "blogs";

export interface AdminPropertyRow {
  id: string;
  propertyCode: string;
  title: string;
  segment: string;
  displayLocality: string;
  monthlyRent: number;
  status: string;
  moderationNotes: string | null;
  createdAt: string;
}

export interface AdminLocationRow {
  id: string;
  name: string;
  slug: string;
  level: "state" | "city" | "locality";
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface AdminCategoryRow {
  id: string;
  name: string;
  slug: string;
  segment: "residential" | "commercial";
  description: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface AdminBrokerRow {
  id: string;
  businessName: string;
  approvalStatus: "pending" | "approved" | "rejected" | "suspended";
  reraNumber: string | null;
  experienceYears: number;
  ownerName: string;
  ownerEmail: string;
}

export interface AdminDashboardData {
  fullName: string;
  email: string;
  roleLabel: string;
  dbConnected: boolean;
  properties: AdminPropertyRow[];
  locations: AdminLocationRow[];
  categories: AdminCategoryRow[];
  brokers: AdminBrokerRow[];
  brokerage: AdminBrokerageData;
  analytics: AdminAnalyticsPayload;
  blogs: AdminBlogRow[];
}

export function AdminDashboardClient({ data }: { data: AdminDashboardData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [reasonByProp, setReasonByProp] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Location CMS state
  const [locName, setLocName] = useState("");
  const [locLevel, setLocLevel] = useState<"state" | "city" | "locality">("locality");
  const [locParentId, setLocParentId] = useState("");
  const [locOrder, setLocOrder] = useState("20");

  // Category CMS state
  const [catName, setCatName] = useState("");
  const [catSegment, setCatSegment] = useState<"residential" | "commercial">(
    "residential"
  );
  const [catDesc, setCatDesc] = useState("");
  const [catOrder, setCatOrder] = useState("25");

  const stats = useMemo(() => {
    return {
      total: data.properties.length,
      pending: data.properties.filter((p) => p.status === "pending_review").length,
      approved: data.properties.filter((p) => p.status === "approved").length,
      onHold: data.properties.filter((p) => p.status === "on_hold").length,
      rejected: data.properties.filter((p) => p.status === "rejected").length,
    };
  }, [data.properties]);

  const filteredProps = useMemo(() => {
    return data.properties.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          p.propertyCode.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q) ||
          p.displayLocality.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data.properties, statusFilter, searchTerm]);

  const statesAndCities = useMemo(
    () =>
      data.locations.filter((l) =>
        locLevel === "city" ? l.level === "state" : l.level === "city"
      ),
    [data.locations, locLevel]
  );

  async function moderateProperty(
    id: string,
    status:
      | "approved"
      | "rejected"
      | "changes_requested"
      | "on_hold"
      | "suspended"
      | "archived"
  ) {
    setFeedback(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/properties/${id}/moderate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          reason: reasonByProp[id] || (status === "approved" ? "Approved by Admin" : ""),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: json.error || "Moderation failed." });
        return;
      }
      setFeedback({ type: "ok", text: `Listing status updated to ${status}.` });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function createLocation(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/locations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: locName,
        level: locLevel,
        parentId: locLevel === "state" ? null : locParentId || null,
        sortOrder: Number(locOrder || 100),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: json.error || "Could not create location." });
      return;
    }
    setLocName("");
    setFeedback({ type: "ok", text: `Added location "${json.location.name}".` });
    router.refresh();
  }

  async function patchLocation(
    id: string,
    payload: { isActive?: boolean; sortOrder?: number }
  ) {
    setFeedback(null);
    const res = await fetch("/api/admin/locations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: json.error || "Update failed." });
      return;
    }
    router.refresh();
  }

  async function createCategory(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: catName,
        segment: catSegment,
        description: catDesc,
        sortOrder: Number(catOrder || 100),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: json.error || "Could not create category." });
      return;
    }
    setCatName("");
    setCatDesc("");
    setFeedback({ type: "ok", text: `Added category "${json.category.name}".` });
    router.refresh();
  }

  async function patchCategory(
    id: string,
    payload: { isActive?: boolean; sortOrder?: number }
  ) {
    setFeedback(null);
    const res = await fetch("/api/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    if (res.ok) router.refresh();
  }

  async function updateBrokerStatus(
    id: string,
    approvalStatus: "approved" | "rejected" | "suspended"
  ) {
    setFeedback(null);
    const res = await fetch(`/api/admin/brokers/${id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approvalStatus }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: json.error || "Broker update failed." });
      return;
    }
    setFeedback({ type: "ok", text: `Broker marked ${approvalStatus}.` });
    router.refresh();
  }

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F7F9FC] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10243E] text-[#D6A84F] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              {data.roleLabel}
            </span>
            <h1 className="text-2xl font-bold text-[#10243E]">
              Admin Governance, Moderation &amp; Taxonomy CMS
            </h1>
            <p className="text-xs sm:text-sm text-[#5B6B82]">
              {data.fullName} · {data.email}
            </p>
          </div>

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

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: "Total Listings", val: stats.total, color: "text-[#10243E]" },
            { label: "Pending Review", val: stats.pending, color: "text-[#2563EB]" },
            { label: "Approved Live", val: stats.approved, color: "text-[#16A36A]" },
            { label: "On Hold", val: stats.onHold, color: "text-amber-700" },
            { label: "Rejected", val: stats.rejected, color: "text-red-600" },
          ].map((m) => (
            <div key={m.label} className="card-surface p-4">
              <div className="text-xs text-[#5B6B82]">{m.label}</div>
              <div className={`text-2xl font-bold mt-1 ${m.color}`}>{m.val}</div>
            </div>
          ))}
        </div>

        {!data.dbConnected && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            Local datastore is initializing. Refresh the page if moderation data is
            still loading.
          </div>
        )}

        {feedback && (
          <div
            className={`p-4 rounded-xl border text-xs flex items-center gap-2 ${
              feedback.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-red-900"
            }`}
          >
            {feedback.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 text-[#16A36A]" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-700" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "analytics" as const, label: "Analytics & Charts", icon: BarChart3 },
            { id: "moderation" as const, label: "Property Approvals", icon: Building2 },
            { id: "locations" as const, label: "Locations CMS", icon: MapPin },
            { id: "categories" as const, label: "Categories CMS", icon: FolderTree },
            { id: "brokers" as const, label: "Broker Approvals", icon: Briefcase },
            { id: "brokerage" as const, label: "Brokerage & Cash", icon: IndianRupee },
            { id: "reports" as const, label: "Reports & Export", icon: FileSpreadsheet },
            { id: "blogs" as const, label: "Blog CMS", icon: BookOpen },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer ${
                  activeTab === t.id
                    ? "bg-[#2563EB] text-white border-[#2563EB]"
                    : "bg-white text-[#10243E] border-[#E6ECF5]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* ANALYTICS & CHARTS */}
        {activeTab === "analytics" && (
          <AdminAnalyticsWorkspace
            analytics={data.analytics}
            propertyCounts={stats}
          />
        )}

        {/* MODERATION QUEUE */}
        {activeTab === "moderation" && (
          <div className="card-surface p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#2563EB]" />
                Property Approval Queue ({filteredProps.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search code, title, locality..."
                  className="h-9 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending_review">pending_review</option>
                  <option value="approved">approved</option>
                  <option value="changes_requested">changes_requested</option>
                  <option value="on_hold">on_hold</option>
                  <option value="rejected">rejected</option>
                  <option value="suspended">suspended</option>
                  <option value="archived">archived</option>
                </select>
              </div>
            </div>

            {filteredProps.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No property records match this filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredProps.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-[#2563EB]">
                            {p.propertyCode}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-white border border-[#DCE5F2] font-semibold">
                            {p.status}
                          </span>
                          <span className="text-[#5B6B82]">
                            {formatDateIN(p.createdAt)}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#10243E] mt-1">
                          {p.title}
                        </h3>
                        <p className="text-xs text-[#5B6B82]">
                          {p.displayLocality} · {p.segment} ·{" "}
                          <strong>{formatINR(p.monthlyRent)}/mo</strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        value={reasonByProp[p.id] ?? p.moderationNotes ?? ""}
                        onChange={(e) =>
                          setReasonByProp((prev) => ({
                            ...prev,
                            [p.id]: e.target.value,
                          }))
                        }
                        placeholder="Moderation note / reason (required for reject, changes, hold, suspend)"
                        className="flex-1 h-9 px-3 rounded-xl border border-[#DCE5F2] bg-white text-xs outline-none"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === p.id}
                          onClick={() => moderateProperty(p.id, "approved")}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#16A36A] text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busyId === p.id}
                          onClick={() => moderateProperty(p.id, "changes_requested")}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Request Changes
                        </button>
                        <button
                          type="button"
                          disabled={busyId === p.id}
                          onClick={() => moderateProperty(p.id, "on_hold")}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          <PauseCircle className="w-3.5 h-3.5" />
                          Hold
                        </button>
                        <button
                          type="button"
                          disabled={busyId === p.id}
                          onClick={() => moderateProperty(p.id, "rejected")}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                        <button
                          type="button"
                          disabled={busyId === p.id}
                          onClick={() => moderateProperty(p.id, "suspended")}
                          className="px-3 py-1.5 rounded-lg bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Suspend
                        </button>
                        <button
                          type="button"
                          disabled={busyId === p.id}
                          onClick={() => moderateProperty(p.id, "archived")}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DCE5F2] bg-white text-[#10243E] text-xs font-semibold cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
                          Archive
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* LOCATIONS CMS */}
        {activeTab === "locations" && (
          <div className="space-y-6">
            <form onSubmit={createLocation} className="card-surface p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#2563EB]" />
                Add State, City/District, or Locality
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <select
                  value={locLevel}
                  onChange={(e) => {
                    setLocLevel(e.target.value as "state" | "city" | "locality");
                    setLocParentId("");
                  }}
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
                >
                  <option value="state">State</option>
                  <option value="city">City / District</option>
                  <option value="locality">Locality</option>
                </select>

                {locLevel !== "state" && (
                  <select
                    value={locParentId}
                    onChange={(e) => setLocParentId(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
                  >
                    <option value="">
                      Assign to {locLevel === "city" ? "State" : "City/District"}
                    </option>
                    {statesAndCities.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                )}

                <input
                  value={locName}
                  onChange={(e) => setLocName(e.target.value)}
                  placeholder="Location name"
                  required
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
                />

                <input
                  type="number"
                  value={locOrder}
                  onChange={(e) => setLocOrder(e.target.value)}
                  placeholder="Sort order"
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Add Location
              </button>
            </form>

            <div className="card-surface p-6 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E6ECF5] text-[#5B6B82]">
                    <th className="py-2.5 pr-4">Level</th>
                    <th className="py-2.5 pr-4">Name</th>
                    <th className="py-2.5 pr-4">Order</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.locations.map((loc) => (
                    <tr key={loc.id} className="border-b border-[#EDF2F7]">
                      <td className="py-2.5 pr-4 uppercase text-xs font-semibold text-[#2563EB]">
                        {loc.level}
                      </td>
                      <td className="py-2.5 pr-4 font-semibold text-[#10243E]">
                        {loc.name}
                      </td>
                      <td className="py-2.5 pr-4">{loc.sortOrder}</td>
                      <td className="py-2.5 pr-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            loc.isActive
                              ? "bg-emerald-50 text-[#16A36A]"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {loc.isActive ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="py-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            patchLocation(loc.id, {
                              sortOrder: Math.max(0, loc.sortOrder - 1),
                            })
                          }
                          className="px-2 py-1 rounded border border-[#DCE5F2] text-xs cursor-pointer"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            patchLocation(loc.id, { sortOrder: loc.sortOrder + 1 })
                          }
                          className="px-2 py-1 rounded border border-[#DCE5F2] text-xs cursor-pointer"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            patchLocation(loc.id, { isActive: !loc.isActive })
                          }
                          className="px-2.5 py-1 rounded border border-[#DCE5F2] text-xs font-semibold cursor-pointer"
                        >
                          {loc.isActive ? "Disable" : "Enable"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES CMS */}
        {activeTab === "categories" && (
          <div className="space-y-6">
            <form onSubmit={createCategory} className="card-surface p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#2563EB]" />
                Add Property Category
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Category name (e.g., Penthouse)"
                  required
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
                />
                <select
                  value={catSegment}
                  onChange={(e) =>
                    setCatSegment(e.target.value as "residential" | "commercial")
                  }
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
                >
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                </select>
                <input
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Short description"
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
                />
                <input
                  type="number"
                  value={catOrder}
                  onChange={(e) => setCatOrder(e.target.value)}
                  placeholder="Sort order"
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Add Category
              </button>
            </form>

            <div className="card-surface p-6 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E6ECF5] text-[#5B6B82]">
                    <th className="py-2.5 pr-4">Segment</th>
                    <th className="py-2.5 pr-4">Category</th>
                    <th className="py-2.5 pr-4">Order</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.categories.map((cat) => (
                    <tr key={cat.id} className="border-b border-[#EDF2F7]">
                      <td className="py-2.5 pr-4 capitalize font-semibold text-[#2563EB]">
                        {cat.segment}
                      </td>
                      <td className="py-2.5 pr-4 font-semibold text-[#10243E]">
                        {cat.name}
                      </td>
                      <td className="py-2.5 pr-4">{cat.sortOrder}</td>
                      <td className="py-2.5 pr-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            cat.isActive
                              ? "bg-emerald-50 text-[#16A36A]"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {cat.isActive ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="py-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            patchCategory(cat.id, {
                              sortOrder: Math.max(0, cat.sortOrder - 1),
                            })
                          }
                          className="px-2 py-1 rounded border border-[#DCE5F2] text-xs cursor-pointer"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            patchCategory(cat.id, { sortOrder: cat.sortOrder + 1 })
                          }
                          className="px-2 py-1 rounded border border-[#DCE5F2] text-xs cursor-pointer"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            patchCategory(cat.id, { isActive: !cat.isActive })
                          }
                          className="px-2.5 py-1 rounded border border-[#DCE5F2] text-xs font-semibold cursor-pointer"
                        >
                          {cat.isActive ? "Disable" : "Enable"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BROKER APPROVALS */}
        {activeTab === "brokers" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              Broker Onboarding Approval Queue ({data.brokers.length})
            </h2>
            {data.brokers.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No broker applications found.
              </div>
            ) : (
              <div className="space-y-3">
                {data.brokers.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#10243E]">
                        {b.businessName || b.ownerName}
                      </div>
                      <div className="text-xs text-[#5B6B82]">
                        {b.ownerName} ({b.ownerEmail}) · {b.experienceYears} yrs exp ·
                        RERA: {b.reraNumber || "N/A"}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-white border border-[#DCE5F2] text-xs font-semibold capitalize">
                        {b.approvalStatus}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateBrokerStatus(b.id, "approved")}
                        className="px-3 py-1.5 rounded-lg bg-[#16A36A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBrokerStatus(b.id, "rejected")}
                        className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBrokerStatus(b.id, "suspended")}
                        className="px-3 py-1.5 rounded-lg bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        Suspend
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* BROKERAGE & CASH RECONCILIATION */}
        {activeTab === "brokerage" && (
          <AdminBrokerageWorkspace data={data.brokerage} />
        )}

        {/* MULTI-PERIOD REPORTS & EXPORT */}
        {activeTab === "reports" && <AdminReportsWorkspace />}

        {/* BLOG CMS */}
        {activeTab === "blogs" && <AdminBlogWorkspace posts={data.blogs} />}
      </div>
    </div>
  );
}
