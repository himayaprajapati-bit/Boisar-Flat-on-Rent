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
  Activity,
  AlertCircle,
  BarChart3,
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Database,
  FileText,
  GitBranch,
  IndianRupee,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  UserPlus,
  Users,
} from "lucide-react";
import { AppRole } from "@/lib/auth/roles";
import { AdvertisementItem, DashboardAdOrientation, computeAdLifecycleStatus } from "@/lib/data/ad-helpers";
import {
  CrmLeadItem,
  PlatformGovernanceConfig,
  RegionalAdminAssignmentItem,
  RolePermissionEntry,
  SubscriptionPlanItem,
  UserSubscriptionItem,
} from "@/lib/crm/enterprise-types";
import { SuperAdminAdsPanel } from "./SuperAdminAdsPanel";
import { SuperAdminAdsCalendar } from "./SuperAdminAdsCalendar";
import { SuperAdminSubscriptionsAndRevenue } from "./SuperAdminSubscriptionsAndRevenue";
import {
  SuperAdminCrmLeadsPanel,
  SuperAdminGovernanceAndBroadcastPanel,
  SuperAdminRegionalAndUsersPanel,
} from "./SuperAdminCrmAndGovernance";
import { formatDateIN, formatINR } from "@/lib/utils";

type SuperSection =
  | "overview"
  | "users"
  | "regional"
  | "properties"
  | "advertisements"
  | "ad_calendar"
  | "subscriptions"
  | "revenue"
  | "crm_leads"
  | "communication"
  | "content"
  | "reports"
  | "permissions"
  | "security"
  | "settings";

export interface SuperAdminDashboardData {
  fullName: string;
  email: string;
  serviceRoleConfigured: boolean;
  integrations: {
    emailConfigured: boolean;
    smsConfigured: boolean;
    turnstileConfigured: boolean;
  };
  users: {
    id: string;
    fullName: string;
    email: string;
    mobile?: string | null;
    role: AppRole;
    isActive: boolean;
    isLocked?: boolean;
    emailVerified?: boolean;
    mobileVerified?: boolean;
    lastLoginAt?: string | null;
    createdAt: string;
  }[];
  settings: {
    key: string;
    value: Record<string, unknown>;
    description: string | null;
  }[];
  auditLogs: {
    id: string;
    action: string;
    actorRole: string | null;
    resourceType: string;
    resourceId: string | null;
    createdAt: string;
  }[];
  dbHealth: {
    table: string;
    count: number;
  }[];
  advertisements: AdvertisementItem[];
  dashboardAdOrientation: DashboardAdOrientation;
  governance: PlatformGovernanceConfig;
  subscriptionPlans: SubscriptionPlanItem[];
  userSubscriptions: UserSubscriptionItem[];
  subscriptionPayments: {
    id: string;
    invoiceNumber: string;
    userName: string;
    planName: string;
    amountInr: number;
    gstAmountInr: number;
    discountInr: number;
    paymentMode: string;
    paidAt: string;
  }[];
  crmLeads: CrmLeadItem[];
  regionalAssignments: RegionalAdminAssignmentItem[];
  rolePermissions: RolePermissionEntry[];
  brokerageStats: {
    totalExpected: number;
    totalCollected: number;
    totalPending: number;
    totalWaived: number;
    entriesCount: number;
  };
  propertiesSummary: {
    id: string;
    propertyCode: string;
    title: string;
    displayLocality: string;
    monthlyRent: number;
    status: string;
  }[];
  loginHistory: {
    id: string;
    email: string;
    role: string;
    channel: string;
    createdAt: string;
  }[];
}

const SIDEBAR_GROUPS: {
  group: string;
  items: { id: SuperSection; label: string; icon: typeof LayoutDashboard }[];
}[] = [
  {
    group: "Command Centre",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
    ],
  },
  {
    group: "Operations Centre",
    items: [
      { id: "users", label: "User Management", icon: Users },
      { id: "regional", label: "Regional Management", icon: MapPin },
      { id: "properties", label: "Property Management", icon: Building2 },
      { id: "advertisements", label: "Advertisement Centre", icon: Megaphone },
      { id: "ad_calendar", label: "Advertisement Calendar", icon: CalendarDays },
      { id: "subscriptions", label: "Subscription Centre", icon: CreditCard },
      { id: "revenue", label: "Revenue Management", icon: IndianRupee },
      { id: "crm_leads", label: "CRM Operations", icon: GitBranch },
      { id: "communication", label: "Communication", icon: Bell },
      { id: "content", label: "Content Management", icon: FileText },
    ],
  },
  {
    group: "Governance Centre",
    items: [
      { id: "permissions", label: "Roles & Permissions", icon: Sliders },
      { id: "security", label: "Security Centre", icon: Lock },
      { id: "settings", label: "System Settings", icon: Settings },
    ],
  },
];

export function SuperAdminDashboardClient({
  data,
}: {
  data: SuperAdminDashboardData;
}) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<SuperSection>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adsState, setAdsState] = useState<AdvertisementItem[]>(data.advertisements);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Privileged staff provisioning state
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffMobile, setStaffMobile] = useState("");
  const [staffRole, setStaffRole] = useState<
    "field_agent" | "operations_admin" | "regional_admin" | "admin" | "super_admin"
  >("regional_admin");
  const [staffPass, setStaffPass] = useState("");
  const [confirmProvision, setConfirmProvision] = useState(false);

  // JSON settings state
  const [settingKey, setSettingKey] = useState(
    data.settings[0]?.key || "platform_governance"
  );
  const [settingJson, setSettingJson] = useState(
    JSON.stringify(data.settings[0]?.value || {}, null, 2)
  );
  const [confirmSetting, setConfirmSetting] = useState(false);
  const [auditSearch, setAuditSearch] = useState("");

  async function handleProvision(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (!confirmProvision) {
      setNotice({
        type: "err",
        text: "Check confirmation before provisioning a privileged account.",
      });
      return;
    }
    const res = await fetch("/api/super-admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: staffName,
        email: staffEmail,
        mobile: staffMobile,
        role: staffRole,
        tempPassword: staffPass,
        confirmedAction: true,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Provisioning failed." });
      return;
    }
    setStaffName("");
    setStaffEmail("");
    setStaffMobile("");
    setStaffPass("");
    setConfirmProvision(false);
    setNotice({
      type: "ok",
      text: `Provisioned ${json.email} as ${json.role}.`,
    });
    router.refresh();
  }

  async function saveSetting(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (!confirmSetting) {
      setNotice({ type: "err", text: "Confirm system setting update first." });
      return;
    }
    try {
      const parsedVal = JSON.parse(settingJson);
      const res = await fetch("/api/super-admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: settingKey,
          value: parsedVal,
          confirmedAction: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setNotice({ type: "err", text: json.error || "Failed to save setting." });
        return;
      }
      setConfirmSetting(false);
      setNotice({ type: "ok", text: `Updated system setting "${settingKey}".` });
      router.refresh();
    } catch {
      setNotice({ type: "err", text: "Invalid JSON payload." });
    }
  }

  async function togglePropertyModeration(propId: string, action: "approve" | "reject") {
    const res = await fetch(`/api/admin/properties/${propId}/moderate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        notes: action === "approve" ? "Approved by Super Admin" : "Needs correction",
      }),
    });
    if (res.ok) {
      setNotice({ type: "ok", text: `Property marked ${action}d.` });
      router.refresh();
    } else {
      setNotice({ type: "err", text: "Property moderation failed." });
    }
  }

  const brokerUsers = data.users
    .filter((u) => u.role === "broker")
    .map((u) => ({ id: u.id, fullName: u.fullName, email: u.email }));

  const chartData = adsState.slice(0, 6).map((a) => ({
    name: a.campaignCode,
    Impressions: a.impressions,
    Clicks: a.clicks,
  }));

  const liveAdsCount = adsState.filter(
    (a) => computeAdLifecycleStatus(a) === "live"
  ).length;
  const pendingAdsCount = adsState.filter(
    (a) => computeAdLifecycleStatus(a) === "pending"
  ).length;

  const filteredAudits = data.auditLogs.filter((a) => {
    if (!auditSearch.trim()) return true;
    const q = auditSearch.toLowerCase();
    return (
      a.action.toLowerCase().includes(q) ||
      a.resourceType.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* MIDNIGHT NAVY SIDEBAR */}
      <aside
        className={`bg-[#101B33] text-white shrink-0 border-r border-slate-800 transition-all ${
          sidebarCollapsed ? "lg:w-20" : "lg:w-64"
        }`}
      >
        <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2">
          {!sidebarCollapsed && (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#FBBF24]">
                Enterprise CRM
              </div>
              <div className="text-sm font-extrabold text-white">
                Super Admin Control
              </div>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg bg-white/10 text-white cursor-pointer"
              aria-label="Toggle sidebar menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="hidden lg:inline-flex p-2 rounded-lg bg-white/10 hover:bg-white/15 text-white cursor-pointer"
              aria-label="Collapse sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav
          className={`p-3 space-y-5 overflow-y-auto ${
            mobileMenuOpen ? "block" : "hidden lg:block"
          }`}
        >
          {SIDEBAR_GROUPS.map((grp) => (
            <div key={grp.group} className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {grp.group}
                </div>
              )}
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    title={item.label}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-[#4169E1] text-white shadow-sm"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!sidebarCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      {/* MAIN IVORY CONTENT AREA */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Top Command Header */}
        <header className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#101B33] text-[#FBBF24] text-[11px] font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Midnight Navy &amp; Gold · Super Admin Supremacy
              </span>
              {data.governance.maintenanceMode && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#EF4444] text-white text-[11px] font-bold">
                  MAINTENANCE MODE ACTIVE
                </span>
              )}
              {data.governance.emergencyStopAds && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#F59E0B] text-[#101B33] text-[11px] font-bold">
                  ADS EMERGENCY STOPPED
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#101B33]">
              Super Admin Control Centre
            </h1>
            <p className="text-xs text-slate-500">
              {data.fullName} · {data.email} · Asia/Kolkata (IST)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/dashboard/admin"
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#4169E1] text-xs font-semibold text-[#101B33]"
            >
              Admin Workspace
            </Link>
            <Link
              href="/dashboard/regional"
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#4169E1] text-xs font-semibold text-[#101B33]"
            >
              Regional Desk
            </Link>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#101B33] text-white text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </header>

        {notice && (
          <div
            className={`p-4 rounded-xl border text-xs flex items-center gap-2 ${
              notice.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-red-900"
            }`}
          >
            {notice.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[#EF4444]" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* 1. OVERVIEW */}
        {(activeSection === "overview" || activeSection === "reports") && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">
                  Registered Users
                </div>
                <div className="text-2xl font-extrabold text-[#101B33] mt-1">
                  {data.users.length}
                </div>
                <div className="text-[11px] text-[#10B981] font-semibold mt-1">
                  Multi-role RBAC Active
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">
                  Verified &amp; Queued Properties
                </div>
                <div className="text-2xl font-extrabold text-[#4169E1] mt-1">
                  {data.propertiesSummary.length}
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">
                  Live Ads / Pending Review
                </div>
                <div className="text-2xl font-extrabold text-[#101B33] mt-1">
                  {liveAdsCount} /{" "}
                  <span className="text-[#F59E0B]">{pendingAdsCount}</span>
                </div>
              </div>
              <div className="rounded-2xl bg-[#101B33] text-white p-5 shadow-sm">
                <div className="text-xs font-semibold text-[#FBBF24]">
                  CRM Pipeline / Active Subs
                </div>
                <div className="text-2xl font-extrabold mt-1">
                  {data.crmLeads.length} / {data.userSubscriptions.length}
                </div>
                <div className="text-[11px] text-slate-300 mt-1">
                  Revenue: {formatINR(data.brokerageStats.totalCollected)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#101B33]">
                    Advertisement Impressions &amp; Clicks Performance
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveSection("advertisements")}
                    className="text-xs font-semibold text-[#4169E1] hover:underline cursor-pointer"
                  >
                    Open Advertisement Centre →
                  </button>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" fontSize={11} />
                      <YAxis fontSize={11} />
                      <Tooltip />
                      <Bar dataKey="Impressions" fill="#4169E1" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Clicks" fill="#10B981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm">
                <h3 className="text-base font-bold text-[#101B33]">
                  Quick Governance Actions
                </h3>
                <div className="grid grid-cols-1 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveSection("advertisements")}
                    className="p-3 rounded-xl bg-blue-50 text-[#4169E1] font-semibold text-left hover:bg-blue-100 cursor-pointer"
                  >
                    Review Pending Ads ({pendingAdsCount}) &amp; Upload Creatives
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection("subscriptions")}
                    className="p-3 rounded-xl bg-emerald-50 text-[#10B981] font-semibold text-left hover:bg-emerald-100 cursor-pointer"
                  >
                    Configure Broker Plans &amp; GST
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection("permissions")}
                    className="p-3 rounded-xl bg-amber-50 text-amber-800 font-semibold text-left hover:bg-amber-100 cursor-pointer"
                  >
                    Emergency Controls &amp; Permissions Matrix
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection("crm_leads")}
                    className="p-3 rounded-xl bg-slate-100 text-[#101B33] font-semibold text-left hover:bg-slate-200 cursor-pointer"
                  >
                    Track CRM Lead Pipeline ({data.crmLeads.length})
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. USER MANAGEMENT & ACCOUNT RECOVERY */}
        {activeSection === "users" && (
          <div className="space-y-6">
            <form
              onSubmit={handleProvision}
              className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm"
            >
              <h2 className="text-base font-bold text-[#101B33] flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#4169E1]" />
                Provision Privileged Staff / Regional Admin Account
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                <input
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Full name"
                  required
                  className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                />
                <input
                  type="email"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  placeholder="Staff email"
                  required
                  className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                />
                <input
                  value={staffMobile}
                  onChange={(e) => setStaffMobile(e.target.value)}
                  placeholder="10-digit mobile"
                  required
                  className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                />
                <select
                  value={staffRole}
                  onChange={(e) =>
                    setStaffRole(
                      e.target.value as
                        | "field_agent"
                        | "operations_admin"
                        | "regional_admin"
                        | "admin"
                        | "super_admin"
                    )
                  }
                  className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                >
                  <option value="regional_admin">Regional Admin</option>
                  <option value="field_agent">Field Agent</option>
                  <option value="operations_admin">Operations Admin</option>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
                <input
                  type="password"
                  value={staffPass}
                  onChange={(e) => setStaffPass(e.target.value)}
                  placeholder="Temp password (10+ chars)"
                  required
                  className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#101B33] cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmProvision}
                  onChange={(e) => setConfirmProvision(e.target.checked)}
                  className="w-4 h-4 accent-[#4169E1]"
                />
                <span>
                  Confirm provisioning privileged account and recording audit trail.
                </span>
              </label>
              <div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#4169E1] text-white text-xs font-semibold cursor-pointer"
                >
                  Create Privileged Account
                </button>
              </div>
            </form>

            <SuperAdminRegionalAndUsersPanel
              mode="users"
              users={data.users}
              regionalAssignments={data.regionalAssignments}
              onNotice={setNotice}
              onRefresh={() => router.refresh()}
            />
          </div>
        )}

        {/* 3. REGIONAL MANAGEMENT */}
        {activeSection === "regional" && (
          <SuperAdminRegionalAndUsersPanel
            mode="regional"
            users={data.users}
            regionalAssignments={data.regionalAssignments}
            onNotice={setNotice}
            onRefresh={() => router.refresh()}
          />
        )}

        {/* 4. PROPERTY MANAGEMENT */}
        {activeSection === "properties" && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#101B33]">
                Global Property Moderation &amp; Approval ({data.propertiesSummary.length})
              </h2>
              <Link
                href="/dashboard/admin"
                className="text-xs font-semibold text-[#4169E1] hover:underline"
              >
                Open Full Admin Property Console →
              </Link>
            </div>
            <div className="space-y-2.5">
              {data.propertiesSummary.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#4169E1]">
                        {p.propertyCode}
                      </span>
                      <span className="font-bold text-[#101B33]">{p.title}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-semibold uppercase text-[10px]">
                        {p.status}
                      </span>
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      {p.displayLocality} · {formatINR(p.monthlyRent)} / mo
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => togglePropertyModeration(p.id, "approve")}
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 text-[#10B981] font-semibold border border-emerald-200 cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePropertyModeration(p.id, "reject")}
                      className="px-3 py-1.5 rounded-lg bg-red-50 text-[#EF4444] font-semibold border border-red-200 cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. ADVERTISEMENT CENTRE */}
        {activeSection === "advertisements" && (
          <SuperAdminAdsPanel
            initialAds={adsState}
            initialOrientation={data.dashboardAdOrientation}
            onNotice={setNotice}
            onAdsChange={setAdsState}
          />
        )}

        {/* 6. ADVERTISEMENT CALENDAR */}
        {activeSection === "ad_calendar" && (
          <SuperAdminAdsCalendar ads={adsState} />
        )}

        {/* 7 & 8. SUBSCRIPTION CENTRE & REVENUE MANAGEMENT */}
        {(activeSection === "subscriptions" || activeSection === "revenue") && (
          <SuperAdminSubscriptionsAndRevenue
            mode={activeSection}
            initialPlans={data.subscriptionPlans}
            initialSubscriptions={data.userSubscriptions}
            payments={data.subscriptionPayments}
            brokerageStats={data.brokerageStats}
            brokerUsers={brokerUsers}
            onNotice={setNotice}
          />
        )}

        {/* 9. CRM LEAD PIPELINE */}
        {activeSection === "crm_leads" && (
          <SuperAdminCrmLeadsPanel
            initialLeads={data.crmLeads}
            onNotice={setNotice}
          />
        )}

        {/* 10, 11, 13. COMMUNICATION, CONTENT & GRANULAR PERMISSIONS */}
        {(activeSection === "communication" ||
          activeSection === "content" ||
          activeSection === "permissions") && (
          <SuperAdminGovernanceAndBroadcastPanel
            mode={activeSection}
            initialPermissions={data.rolePermissions}
            initialGovernance={data.governance}
            onNotice={setNotice}
          />
        )}

        {/* 14. SECURITY CENTRE */}
        {activeSection === "security" && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm">
              <h2 className="text-lg font-bold text-[#101B33] flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#4169E1]" />
                Recent Login History ({data.loginHistory.length})
              </h2>
              {data.loginHistory.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Fresh logins will appear here automatically.
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {data.loginHistory.map((h) => (
                    <div
                      key={h.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold text-[#101B33]">{h.email}</span>
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-[#4169E1] font-semibold">
                        {h.role}
                      </span>
                      <span className="text-slate-500">
                        {h.channel} · {formatDateIN(h.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#101B33]">
                  Immutable Audit Logs ({filteredAudits.length})
                </h3>
                <input
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Filter action or resource..."
                  className="h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs outline-none"
                />
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {filteredAudits.map((a) => (
                  <div
                    key={a.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-mono font-bold text-[#4169E1]">
                      {a.action}
                    </span>
                    <span className="text-[#101B33]">
                      Role: {a.actorRole || "system"} · {a.resourceType}
                    </span>
                    <span className="text-slate-500">{formatDateIN(a.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 15. SYSTEM SETTINGS & HEALTH */}
        {activeSection === "settings" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {data.dbHealth.map((item) => (
                <div
                  key={item.table}
                  className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm"
                >
                  <div className="text-xs font-mono text-slate-500 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-[#4169E1]" />
                    {item.table}
                  </div>
                  <div className="text-xl font-bold text-[#101B33] mt-1">
                    {item.count} rows
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm">
              <h3 className="text-base font-bold text-[#101B33] flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#4169E1]" />
                Storage Buckets Configured (8) &amp; Integrations
              </h3>
              <div className="flex flex-wrap gap-2 text-xs">
                {[
                  "property-public",
                  "owner-private",
                  "tenant-private",
                  "broker-private",
                  "identity-documents",
                  "ownership-documents",
                  "agreements",
                  "profile-images",
                ].map((b) => (
                  <span
                    key={b}
                    className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[#101B33]"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            <form
              onSubmit={saveSetting}
              className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm"
            >
              <h2 className="text-base font-bold text-[#101B33]">
                Configure System Settings JSON
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={settingKey}
                  onChange={(e) => setSettingKey(e.target.value)}
                  className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono outline-none"
                />
                <div className="flex flex-wrap gap-1.5">
                  {data.settings.map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => {
                        setSettingKey(s.key);
                        setSettingJson(JSON.stringify(s.value, null, 2));
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono cursor-pointer"
                    >
                      {s.key}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={settingJson}
                onChange={(e) => setSettingJson(e.target.value)}
                rows={6}
                className="w-full p-3.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-xs outline-none"
              />
              <label className="inline-flex items-center gap-2 text-xs text-[#101B33] cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmSetting}
                  onChange={(e) => setConfirmSetting(e.target.checked)}
                  className="w-4 h-4 accent-[#4169E1]"
                />
                <span>Confirm updating system setting in local backend store</span>
              </label>
              <div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#4169E1] text-white text-xs font-semibold cursor-pointer"
                >
                  Save System Setting
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
