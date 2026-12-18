"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Bell,
  Download,
  KeyRound,
  Lock,
  MapPin,
  Plus,
  Send,
  ShieldAlert,
  Unlock,
  Users,
} from "lucide-react";
import {
  CrmLeadItem,
  LEAD_STAGES,
  LeadStage,
  PERMISSION_ACTIONS,
  PERMISSION_MODULES,
  PlatformGovernanceConfig,
  RegionalAdminAssignmentItem,
  RolePermissionEntry,
} from "@/lib/crm/enterprise-types";
import { AppRole, ROLE_LABELS } from "@/lib/auth/roles";
import { formatDateIN } from "@/lib/utils";

export function SuperAdminCrmLeadsPanel({
  initialLeads,
  onNotice,
}: {
  initialLeads: CrmLeadItem[];
  onNotice: (n: { type: "ok" | "err"; text: string }) => void;
}) {
  const [leads, setLeads] = useState<CrmLeadItem[]>(initialLeads);
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [leadName, setLeadName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [regionSlug, setRegionSlug] = useState("palghar-district");
  const [propertyTitle, setPropertyTitle] = useState("");
  const [agentName, setAgentName] = useState("Rohan Kulkarni");

  function mapLeads(raw: Record<string, unknown>[]): CrmLeadItem[] {
    return raw.map((l) => ({
      id: String(l.id),
      leadCode: String(l.lead_code),
      leadName: String(l.lead_name),
      mobileMasked: String(l.mobile_masked || ""),
      email: String(l.email || ""),
      regionSlug: String(l.region_slug || "palghar-district"),
      propertyTitle: String(l.property_title || ""),
      stage: String(l.stage || "New Enquiry") as LeadStage,
      assignedAgentName: String(l.assigned_agent_name || "Unassigned"),
      followUpAt: l.follow_up_at ? String(l.follow_up_at) : null,
      lostReason: l.lost_reason ? String(l.lost_reason) : null,
      notes: String(l.notes || ""),
      updatedAt: String(l.updated_at || new Date().toISOString()),
    }));
  }

  async function handleAddLead(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/super-admin/crm-leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadName,
        mobile,
        email,
        regionSlug,
        propertyTitle,
        assignedAgentName: agentName,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotice({ type: "err", text: json.error || "Could not create lead." });
      return;
    }
    setLeads(mapLeads(json.leads));
    setLeadName("");
    setMobile("");
    setEmail("");
    setPropertyTitle("");
    onNotice({ type: "ok", text: "CRM lead created with duplicate check." });
  }

  async function updateLeadStage(leadId: string, nextStage: LeadStage) {
    let lostReason: string | null = null;
    if (nextStage === "Closed / Lost") {
      lostReason = window.prompt("Optional reason lead was lost:", "Budget mismatch");
    }
    const res = await fetch("/api/super-admin/crm-leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: leadId, stage: nextStage, lostReason }),
    });
    const json = await res.json();
    if (res.ok) {
      setLeads(mapLeads(json.leads));
      onNotice({ type: "ok", text: `Lead moved to stage "${nextStage}".` });
    }
  }

  const filtered = leads.filter(
    (l) => stageFilter === "all" || l.stage === stageFilter
  );

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAddLead}
        className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm"
      >
        <h2 className="text-lg font-bold text-[#101B33]">
          Add CRM Enquiry / Lead (Duplicate Enquiry Detection Active)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input
            required
            placeholder="Lead Full Name *"
            value={leadName}
            onChange={(e) => setLeadName(e.target.value)}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
          />
          <input
            required
            placeholder="Mobile Number *"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
          />
          <input
            type="email"
            placeholder="Email (for duplicate check)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
          />
          <select
            value={regionSlug}
            onChange={(e) => setRegionSlug(e.target.value)}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
          >
            <option value="palghar-district">Palghar District</option>
            <option value="surat">Surat</option>
            <option value="mumbai">Mumbai</option>
            <option value="delhi">Delhi NCR</option>
            <option value="faridabad">Faridabad</option>
          </select>
          <input
            required
            placeholder="Interested Property Title *"
            value={propertyTitle}
            onChange={(e) => setPropertyTitle(e.target.value)}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
          />
          <input
            placeholder="Assigned Field Agent"
            value={agentName}
            onChange={(e) => setAgentName(e.target.value)}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4169E1] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Lead to Pipeline
        </button>
      </form>

      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#101B33]">
            8-Stage CRM Lead Conversion Pipeline ({filtered.length})
          </h3>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs outline-none"
          >
            <option value="all">All Pipeline Stages</option>
            {LEAD_STAGES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          {filtered.map((lead) => (
            <div
              key={lead.id}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-[#4169E1]">
                    {lead.leadCode}
                  </span>
                  <span className="font-bold text-[#101B33]">{lead.leadName}</span>
                  <span className="text-slate-500">{lead.mobileMasked}</span>
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-[#4169E1] font-semibold">
                    {lead.regionSlug}
                  </span>
                </div>
                <div className="text-slate-600">
                  Property: <b>{lead.propertyTitle}</b> · Agent:{" "}
                  <b>{lead.assignedAgentName}</b>
                </div>
                {lead.notes && <div className="text-slate-500">{lead.notes}</div>}
                {lead.lostReason && (
                  <div className="text-[#EF4444]">Lost reason: {lead.lostReason}</div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={lead.stage}
                  onChange={(e) =>
                    updateLeadStage(lead.id, e.target.value as LeadStage)
                  }
                  className="h-9 px-3 rounded-xl border border-slate-300 bg-white font-semibold text-[#101B33] outline-none"
                >
                  {LEAD_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SuperAdminRegionalAndUsersPanel({
  mode,
  users,
  regionalAssignments,
  onNotice,
  onRefresh,
}: {
  mode: "users" | "regional";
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
  regionalAssignments: RegionalAdminAssignmentItem[];
  onNotice: (n: { type: "ok" | "err"; text: string }) => void;
  onRefresh: () => void;
}) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  // Regional assignment state
  const [targetAdminId, setTargetAdminId] = useState(
    users.find((u) => u.role === "regional_admin" || u.role === "admin")?.id ||
      users[0]?.id ||
      ""
  );
  const [regionInput, setRegionInput] = useState("palghar-district");
  const [userLimit, setUserLimit] = useState(500);
  const [canApproveAds, setCanApproveAds] = useState(false);

  async function runRecovery(
    userId: string,
    recoveryAction:
      | "trigger_reset"
      | "resend_verification"
      | "unlock_account"
      | "lock_account"
      | "force_logout"
      | "verify_mobile"
  ) {
    const res = await fetch("/api/super-admin/governance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "account_recovery",
        userId,
        recoveryAction,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotice({ type: "err", text: json.error || "Recovery action failed." });
      return;
    }
    onNotice({
      type: "ok",
      text: `Executed ${recoveryAction.replace("_", " ")} (passwords remain securely hashed and hidden).`,
    });
    onRefresh();
  }

  async function handleAssignRegion(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/super-admin/governance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "assign_regional_admin",
        userId: targetAdminId,
        regionSlugs: [regionInput],
        userLimit: Number(userLimit),
        canApproveAds,
        canApproveListings: true,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotice({ type: "err", text: json.error || "Could not delegate region." });
      return;
    }
    onNotice({ type: "ok", text: `Regional territory "${regionInput}" delegated.` });
    onRefresh();
  }

  if (mode === "regional") {
    return (
      <div className="space-y-6">
        <form
          onSubmit={handleAssignRegion}
          className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm"
        >
          <h2 className="text-lg font-bold text-[#101B33] flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#4169E1]" />
            Regional Admin Territory Delegation
          </h2>
          <p className="text-xs text-slate-500">
            Assign or transfer territories (e.g., Palghar District, Surat). Regional Admins
            are isolated to their assigned territories.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <select
              value={targetAdminId}
              onChange={(e) => setTargetAdminId(e.target.value)}
              className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.fullName} ({ROLE_LABELS[u.role]})
                </option>
              ))}
            </select>
            <select
              value={regionInput}
              onChange={(e) => setRegionInput(e.target.value)}
              className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              <option value="palghar-district">Palghar District</option>
              <option value="surat">Surat</option>
              <option value="mumbai">Mumbai</option>
              <option value="delhi">Delhi NCR</option>
              <option value="faridabad">Faridabad</option>
              <option value="north-goa">North Goa</option>
              <option value="south-goa">South Goa</option>
            </select>
            <input
              type="number"
              value={userLimit}
              onChange={(e) => setUserLimit(Number(e.target.value))}
              placeholder="Max Regional Users"
              className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
            <label className="inline-flex items-center gap-2 px-3 h-10 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={canApproveAds}
                onChange={(e) => setCanApproveAds(e.target.checked)}
                className="accent-[#4169E1]"
              />
              <span>Delegate Ad Approval</span>
            </label>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#4169E1] text-white text-xs font-semibold cursor-pointer"
          >
            Save Regional Delegation
          </button>
        </form>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm">
          <h3 className="text-base font-bold text-[#101B33]">
            Active Regional Assignments ({regionalAssignments.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {regionalAssignments.map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#101B33]">{a.adminName}</span>
                  <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 font-bold">
                    {a.regionSlugs.join(", ")}
                  </span>
                </div>
                <div className="text-slate-500">{a.adminEmail}</div>
                <div className="flex flex-wrap gap-2 text-[11px] pt-1">
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200">
                    User Quota: {a.userLimit}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200">
                    Ad Approval: {a.canApproveAds ? "Delegated" : "Super Admin Only"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.mobile || "").includes(q)
    );
  });

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#101B33] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#4169E1]" />
            Central User Directory &amp; Account Recovery Centre ({filteredUsers.length})
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Security Policy: Passwords are stored irreversibly hashed and never exposed.
            Trigger reset links, unlock accounts, or force-logout sessions safely.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or mobile..."
            className="h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
          >
            <option value="all">All Categories</option>
            <option value="tenant">Tenants</option>
            <option value="owner">Property Owners</option>
            <option value="broker">Agents / Brokers</option>
            <option value="regional_admin">Regional Admins</option>
            <option value="field_agent">Field Agents</option>
            <option value="operations_admin">Operations Admin</option>
            <option value="admin">Admins</option>
            <option value="super_admin">Super Admin</option>
          </select>
        </div>
      </div>

      <div className="space-y-2.5">
        {filteredUsers.map((u) => (
          <div
            key={u.id}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-[#101B33]">{u.fullName}</span>
                <span className="px-2 py-0.5 rounded bg-blue-50 text-[#4169E1] font-semibold">
                  {ROLE_LABELS[u.role]}
                </span>
                <span
                  className={`px-2 py-0.5 rounded font-bold ${
                    u.isLocked
                      ? "bg-red-100 text-[#EF4444]"
                      : u.isActive
                      ? "bg-emerald-100 text-[#10B981]"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {u.isLocked ? "LOCKED" : u.isActive ? "ACTIVE" : "SUSPENDED"}
                </span>
              </div>
              <div className="text-slate-600 font-mono text-[11px]">
                ID: {u.id.slice(0, 12)}… · Email: <b>{u.email}</b> · Mobile:{" "}
                <b>{u.mobile || "—"}</b>
              </div>
              <div className="text-slate-500 text-[11px]">
                Email: {u.emailVerified ? "Verified" : "Unverified"} · Mobile:{" "}
                {u.mobileVerified ? "Verified" : "Unverified"} · Last Login:{" "}
                {u.lastLoginAt ? formatDateIN(u.lastLoginAt) : "Not recorded yet"}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => runRecovery(u.id, "trigger_reset")}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#4169E1] font-semibold text-[#101B33] cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#4169E1]" />
                Reset Link
              </button>
              <button
                type="button"
                onClick={() =>
                  runRecovery(u.id, u.isLocked ? "unlock_account" : "lock_account")
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-[#101B33] cursor-pointer"
              >
                {u.isLocked ? (
                  <Unlock className="w-3.5 h-3.5 text-[#10B981]" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#F59E0B]" />
                )}
                {u.isLocked ? "Unlock" : "Lock"}
              </button>
              <button
                type="button"
                onClick={() => runRecovery(u.id, "force_logout")}
                className="px-2.5 py-1.5 rounded-lg bg-red-50 border border-red-200 font-semibold text-[#EF4444] cursor-pointer"
              >
                Force Logout
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SuperAdminGovernanceAndBroadcastPanel({
  mode,
  initialPermissions,
  initialGovernance,
  onNotice,
}: {
  mode: "permissions" | "communication" | "content";
  initialPermissions: RolePermissionEntry[];
  initialGovernance: PlatformGovernanceConfig;
  onNotice: (n: { type: "ok" | "err"; text: string }) => void;
}) {
  const [permissions, setPermissions] =
    useState<RolePermissionEntry[]>(initialPermissions);
  const [gov, setGov] = useState<PlatformGovernanceConfig>(initialGovernance);
  const [selectedRole, setSelectedRole] = useState("regional_admin");

  // Announcement state
  const [audience, setAudience] = useState<
    "all" | "tenant" | "owner" | "broker" | "regional_admin"
  >("all");
  const [channel, setChannel] = useState<"in_app" | "email" | "sms" | "whatsapp">(
    "in_app"
  );
  const [notifTitle, setNotifTitle] = useState("");
  const [notifBody, setNotifBody] = useState("");

  async function togglePermission(
    role: string,
    mod: string,
    act: (typeof PERMISSION_ACTIONS)[number],
    currentVal: boolean
  ) {
    const res = await fetch("/api/super-admin/governance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_permission",
        role,
        module: mod,
        permAction: act,
        allowed: !currentVal,
      }),
    });
    const json = await res.json();
    if (res.ok && json.rolePermissions) {
      setPermissions(json.rolePermissions);
      onNotice({
        type: "ok",
        text: `Updated permission ${role}.${mod}.${act} = ${!currentVal}.`,
      });
    }
  }

  async function patchGovernance(patch: Partial<PlatformGovernanceConfig>) {
    const res = await fetch("/api/super-admin/governance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_governance", patch }),
    });
    const json = await res.json();
    if (res.ok) {
      setGov((prev) => ({ ...prev, ...patch }));
      onNotice({ type: "ok", text: "Global control policy saved." });
    } else {
      onNotice({ type: "err", text: json.error || "Update failed." });
    }
  }

  async function sendAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/super-admin/governance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "broadcast_notification",
        targetAudience: audience,
        channel,
        title: notifTitle,
        body: notifBody,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotice({ type: "err", text: json.error || "Broadcast failed." });
      return;
    }
    setNotifTitle("");
    setNotifBody("");
    onNotice({
      type: "ok",
      text: `Announcement dispatched via ${channel.toUpperCase()} to ${audience}.`,
    });
  }

  if (mode === "communication") {
    return (
      <form
        onSubmit={sendAnnouncement}
        className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm"
      >
        <h2 className="text-lg font-bold text-[#101B33] flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#4169E1]" />
          Platform-Wide Notification &amp; Announcement Centre
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Target Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as typeof audience)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              <option value="all">All Users</option>
              <option value="tenant">Tenants Only</option>
              <option value="owner">Property Owners Only</option>
              <option value="broker">Agents / Brokers Only</option>
              <option value="regional_admin">Regional Admins</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Delivery Channel</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as typeof channel)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              <option value="in_app">In-App Notification Bell</option>
              <option value="email">Email (Configured Provider)</option>
              <option value="sms">SMS Alert</option>
              <option value="whatsapp">WhatsApp (Consented)</option>
            </select>
          </div>
        </div>
        <input
          required
          value={notifTitle}
          onChange={(e) => setNotifTitle(e.target.value)}
          placeholder="Announcement Subject"
          className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs outline-none"
        />
        <textarea
          required
          rows={4}
          value={notifBody}
          onChange={(e) => setNotifBody(e.target.value)}
          placeholder="Write platform announcement..."
          className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs outline-none resize-none"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4169E1] text-white text-xs font-semibold cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>Dispatch Announcement</span>
        </button>
      </form>
    );
  }

  if (mode === "content") {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
        <h2 className="text-lg font-bold text-[#101B33]">
          Content &amp; Policy Controls (Backend Copy &amp; Backup)
        </h2>
        <p className="text-xs text-slate-500">
          Public Home Page visual design remains locked &amp; preserved. Manage backend
          site-wide alert banner text, agent ad caps, and system backup snapshots below.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold mb-1">
              Site Notice Banner Text (Optional)
            </label>
            <input
              value={gov.siteAnnouncementBanner}
              onChange={(e) =>
                setGov({ ...gov, siteAnnouncementBanner: e.target.value })
              }
              placeholder="e.g., Festive Zero-Brokerage Campaign Live Across Boisar"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">
              Default Max Active Ads per Broker
            </label>
            <input
              type="number"
              value={gov.defaultMaxAgentActiveAds}
              onChange={(e) =>
                setGov({ ...gov, defaultMaxAgentActiveAds: Number(e.target.value) })
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              patchGovernance({
                siteAnnouncementBanner: gov.siteAnnouncementBanner,
                defaultMaxAgentActiveAds: gov.defaultMaxAgentActiveAds,
              })
            }
            className="px-5 py-2.5 rounded-xl bg-[#4169E1] text-white text-xs font-semibold cursor-pointer"
          >
            Save Policy Settings
          </button>
          <a
            href="/api/super-admin/governance?export=backup"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-[#101B33] text-xs font-semibold"
          >
            <Download className="w-4 h-4 text-[#4169E1]" />
            <span>Download Full CRM JSON Backup</span>
          </a>
        </div>
      </div>
    );
  }

  const roleMatrix = permissions.filter((p) => p.role === selectedRole);

  return (
    <div className="space-y-6">
      {/* Super Admin Emergency & Global Switchboard */}
      <div className="rounded-2xl bg-[#101B33] text-white p-6 space-y-4 shadow-md">
        <div className="flex items-center gap-2 text-[#FBBF24] text-xs font-bold uppercase tracking-wider">
          <ShieldAlert className="w-4 h-4" />
          Super Admin Emergency &amp; Global Switchboard
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            {
              key: "maintenanceMode" as const,
              label: "Maintenance Mode",
              desc: "Blocks non-Super-Admin logins",
              danger: true,
            },
            {
              key: "emergencyStopAds" as const,
              label: "Emergency Stop All Ads",
              desc: "Hides every live campaign immediately",
              danger: true,
            },
            {
              key: "registrationOpen" as const,
              label: "Public Signup Open",
              desc: "Allow Owner/Tenant/Broker signups",
              danger: false,
            },
            {
              key: "allowRegionalAdApproval" as const,
              label: "Regional Ad Delegation",
              desc: "Let Regional Admins pre-approve ads",
              danger: false,
            },
          ].map((sw) => {
            const active = Boolean(gov[sw.key]);
            return (
              <div
                key={sw.key}
                className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="font-bold flex items-center gap-1.5">
                    {sw.danger && active && (
                      <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444]" />
                    )}
                    {sw.label}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{sw.desc}</div>
                </div>
                <button
                  type="button"
                  onClick={() => patchGovernance({ [sw.key]: !active })}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                    active
                      ? sw.danger
                        ? "bg-[#EF4444] text-white"
                        : "bg-[#10B981] text-white"
                      : "bg-white/15 text-slate-200"
                  }`}
                >
                  {active ? "ENABLED (Click to Toggle)" : "DISABLED (Click to Toggle)"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Granular Permission Matrix */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#101B33]">
              Granular Feature Permission Matrix
            </h3>
            <p className="text-xs text-slate-500">
              Configure independent view/create/edit/delete/approve/reject/publish/suspend
              permissions per role.
            </p>
          </div>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold outline-none"
          >
            <option value="regional_admin">Regional Admin</option>
            <option value="admin">Administrator</option>
            <option value="operations_admin">Operations Admin</option>
            <option value="broker">Agent / Broker</option>
            <option value="owner">Property Owner</option>
            <option value="field_agent">Field Agent</option>
            <option value="tenant">Tenant</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase">
                <th className="py-2 pr-3">Module</th>
                {PERMISSION_ACTIONS.map((a) => (
                  <th key={a} className="py-2 px-2 text-center">
                    {a}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PERMISSION_MODULES.map((mod) => {
                const entry = roleMatrix.find((r) => r.module === mod);
                return (
                  <tr key={mod}>
                    <td className="py-2.5 pr-3 font-bold text-[#101B33] capitalize">
                      {mod.replace("_", " ")}
                    </td>
                    {PERMISSION_ACTIONS.map((act) => {
                      const checked = Boolean(entry?.actions?.[act]);
                      return (
                        <td key={act} className="py-2.5 px-2 text-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              togglePermission(selectedRole, mod, act, checked)
                            }
                            className="w-4 h-4 accent-[#4169E1] cursor-pointer"
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
