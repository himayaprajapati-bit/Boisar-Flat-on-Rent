"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Database,
  KeyRound,
  Lock,
  LogOut,
  Megaphone,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { AppRole, ROLE_LABELS } from "@/lib/auth/roles";
import { AdvertisementItem, DashboardAdOrientation } from "@/lib/data/ad-helpers";
import { SuperAdminAdsPanel } from "./SuperAdminAdsPanel";
import { formatDateIN } from "@/lib/utils";

type SuperTab = "users" | "advertisements" | "settings" | "security_mfa" | "audit_health";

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
    role: AppRole;
    isActive: boolean;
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
}

export function SuperAdminDashboardClient({
  data,
}: {
  data: SuperAdminDashboardData;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SuperTab>("users");
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Staff provisioning
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffMobile, setStaffMobile] = useState("");
  const [staffRole, setStaffRole] = useState<
    "field_agent" | "operations_admin" | "admin" | "super_admin"
  >("field_agent");
  const [staffPass, setStaffPass] = useState("");
  const [confirmProvision, setConfirmProvision] = useState(false);

  // System settings
  const [settingKey, setSettingKey] = useState(
    data.settings[0]?.key || "platform_identity"
  );
  const [settingJson, setSettingJson] = useState(
    JSON.stringify(data.settings[0]?.value || { maintenance_mode: false }, null, 2)
  );
  const [confirmSetting, setConfirmSetting] = useState(false);

  // Audit filter
  const [auditSearch, setAuditSearch] = useState("");

  // Local session MFA status
  const [mfaFactors, setMfaFactors] = useState<
    { id: string; status: string; friendly_name?: string }[]
  >([]);
  const [qrUri, setQrUri] = useState<string | null>(null);
  const [enrollFactorId, setEnrollFactorId] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState("");

  async function handleProvision(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (!confirmProvision) {
      setNotice({
        type: "err",
        text: "Check the confirmation box before creating a privileged account.",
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
      text: `Provisioned ${json.email} with role ${json.role}.`,
    });
    router.refresh();
  }

  async function toggleUserActive(userId: string, isActive: boolean) {
    setNotice(null);
    const res = await fetch("/api/super-admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isActive, confirmedAction: true }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Update failed." });
      return;
    }
    router.refresh();
  }

  async function saveSetting(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (!confirmSetting) {
      setNotice({
        type: "err",
        text: "Confirm sensitive system setting change first.",
      });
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
      setNotice({ type: "ok", text: `System setting "${settingKey}" updated.` });
      router.refresh();
    } catch {
      setNotice({ type: "err", text: "Setting value must be valid JSON." });
    }
  }

  async function startMfaEnroll() {
    setNotice({
      type: "ok",
      text: "Localhost session security is active (HMAC-SHA256 signed cookies). External TOTP MFA providers are disabled in localhost-only mode.",
    });
  }

  async function verifyMfaEnroll() {
    if (!enrollFactorId || !totpCode) return;
    setQrUri(null);
    setEnrollFactorId(null);
    setTotpCode("");
    setMfaFactors([
      {
        id: "local-session-security",
        status: "verified",
        friendly_name: "Localhost Signed Session",
      },
    ]);
  }

  const filteredAudits = data.auditLogs.filter((a) => {
    if (!auditSearch.trim()) return true;
    const q = auditSearch.toLowerCase();
    return (
      a.action.toLowerCase().includes(q) ||
      a.resourceType.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F7F9FC] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10243E] text-[#D6A84F] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Super Admin Control Center
            </span>
            <h1 className="text-2xl font-bold text-[#10243E]">
              Platform Governance, Security &amp; System Health
            </h1>
            <p className="text-xs sm:text-sm text-[#5B6B82]">
              {data.fullName} · {data.email}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/admin"
              className="px-3.5 py-2 rounded-xl border border-[#DCE5F2] bg-white text-xs font-semibold text-[#10243E]"
            >
              Admin Workspace
            </Link>
            <Link
              href="/dashboard/operations"
              className="px-3.5 py-2 rounded-xl border border-[#DCE5F2] bg-white text-xs font-semibold text-[#10243E]"
            >
              Operations Desk
            </Link>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10243E] text-white text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>

        {notice && (
          <div
            className={`p-4 rounded-xl border text-xs flex items-center gap-2 ${
              notice.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-red-900"
            }`}
          >
            {notice.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 text-[#16A36A]" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-700" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {[
            { id: "users" as const, label: "Admins & Role Provisioning", icon: Users },
            { id: "advertisements" as const, label: "Advertisements & Posters", icon: Megaphone },
            { id: "settings" as const, label: "System & Integrations", icon: Settings },
            { id: "security_mfa" as const, label: "Security & Admin MFA", icon: KeyRound },
            { id: "audit_health" as const, label: "Audit Logs & DB/Storage", icon: Database },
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

        {/* USERS & PROVISIONING */}
        {activeTab === "users" && (
          <div className="space-y-6">
            <form onSubmit={handleProvision} className="card-surface p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#2563EB]" />
                Provision Privileged Account (Field Agent / Operations / Admin / Super Admin)
              </h2>
              {!data.serviceRoleConfigured && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  Staff provisioning is currently unavailable.
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <input
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Full name"
                  required
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
                />
                <input
                  type="email"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  placeholder="Staff email"
                  required
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
                />
                <input
                  value={staffMobile}
                  onChange={(e) => setStaffMobile(e.target.value)}
                  placeholder="10-digit mobile"
                  required
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
                />
                <select
                  value={staffRole}
                  onChange={(e) =>
                    setStaffRole(
                      e.target.value as
                        | "field_agent"
                        | "operations_admin"
                        | "admin"
                        | "super_admin"
                    )
                  }
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
                >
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
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#10243E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmProvision}
                  onChange={(e) => setConfirmProvision(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB]"
                />
                <span>
                  I confirm creating this privileged staff/administrator account and
                  logging it to audit_logs.
                </span>
              </label>

              <div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Create Privileged Account
                </button>
              </div>
            </form>

            <div className="card-surface p-6 overflow-x-auto">
              <h2 className="text-base font-bold text-[#10243E] mb-3">
                Registered Platform Accounts ({data.users.length})
              </h2>
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E6ECF5] text-[#5B6B82]">
                    <th className="py-2.5 pr-4">Name</th>
                    <th className="py-2.5 pr-4">Email</th>
                    <th className="py-2.5 pr-4">Role</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((u) => (
                    <tr key={u.id} className="border-b border-[#EDF2F7]">
                      <td className="py-2.5 pr-4 font-semibold">{u.fullName}</td>
                      <td className="py-2.5 pr-4 font-mono text-xs">{u.email}</td>
                      <td className="py-2.5 pr-4 text-xs font-semibold text-[#2563EB]">
                        {ROLE_LABELS[u.role]}
                      </td>
                      <td className="py-2.5 pr-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            u.isActive
                              ? "bg-emerald-50 text-[#16A36A]"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {u.isActive ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() => toggleUserActive(u.id, !u.isActive)}
                          className="px-2.5 py-1 rounded border border-[#DCE5F2] text-xs font-semibold cursor-pointer"
                        >
                          {u.isActive ? "Suspend" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SYSTEM SETTINGS & INTEGRATIONS */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  name: "Email Notification Provider",
                  ready: data.integrations.emailConfigured,
                  env: "EMAIL_PROVIDER / EMAIL_API_KEY",
                },
                {
                  name: "SMS OTP & Alerts Provider",
                  ready: data.integrations.smsConfigured,
                  env: "SMS_PROVIDER / SMS_API_KEY",
                },
                {
                  name: "Bot Protection (Turnstile)",
                  ready: data.integrations.turnstileConfigured,
                  env: "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
                },
              ].map((intg) => (
                <div key={intg.name} className="card-surface p-5 space-y-2">
                  <div className="text-sm font-bold text-[#10243E]">{intg.name}</div>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      intg.ready
                        ? "bg-emerald-50 text-[#16A36A]"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {intg.ready ? "Configured" : "Credentials Missing"}
                  </span>
                  <div className="text-[11px] font-mono text-[#5B6B82]">{intg.env}</div>
                </div>
              ))}
            </div>

            <form onSubmit={saveSetting} className="card-surface p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#10243E]">
                Configure System Settings JSON
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={settingKey}
                  onChange={(e) => setSettingKey(e.target.value)}
                  placeholder="Setting key (e.g., matching_weights)"
                  className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm font-mono outline-none"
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
                      className="px-2.5 py-1 rounded-lg bg-[#F7F9FC] border border-[#DCE5F2] text-xs font-mono cursor-pointer"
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
                className="w-full p-3.5 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] font-mono text-xs outline-none"
              />

              <label className="inline-flex items-center gap-2 text-xs text-[#10243E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmSetting}
                  onChange={(e) => setConfirmSetting(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB]"
                />
                <span>
                  I confirm modifying this global system setting and recording an
                  audit entry.
                </span>
              </label>

              <div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Save System Setting
                </button>
              </div>
            </form>
          </div>
        )}

        {/* SECURITY & ADMIN MFA */}
        {activeTab === "security_mfa" && (
          <div className="card-surface p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
                  <Lock className="w-5 h-5 text-[#2563EB]" />
                  Administrator TOTP Multi-Factor Authentication (MFA)
                </h2>
                <p className="text-xs sm:text-sm text-[#5B6B82] mt-1">
                  Localhost administrator session protection uses HMAC-SHA256 HTTP-only
                  cookies.
                </p>
              </div>
              <button
                type="button"
                onClick={startMfaEnroll}
                className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                Enroll TOTP Factor
              </button>
            </div>

            {mfaFactors.length > 0 && (
              <div className="space-y-2">
                {mfaFactors.map((f) => (
                  <div
                    key={f.id}
                    className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between"
                  >
                    <span className="font-semibold text-[#10243E]">
                      {f.friendly_name || "TOTP Authenticator"}
                    </span>
                    <span className="font-mono uppercase text-[#16A36A] font-bold">
                      {f.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {qrUri && (
              <div className="p-5 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-3">
                <p className="text-xs font-semibold text-[#10243E]">
                  Scan this QR code in Google Authenticator / Authy and enter the
                  6-digit verification code:
                </p>
                <img src={qrUri} alt="MFA QR Code" className="w-40 h-40 bg-white p-2 rounded-lg border" />
                <div className="flex items-center gap-2">
                  <input
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder="6-digit code"
                    maxLength={6}
                    className="h-10 w-36 px-3 rounded-xl border border-[#DCE5F2] bg-white font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={verifyMfaEnroll}
                    className="px-4 py-2 rounded-xl bg-[#16A36A] text-white text-xs font-semibold cursor-pointer"
                  >
                    Verify &amp; Activate
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ADVERTISEMENTS & POSTER CMS */}
        {activeTab === "advertisements" && (
          <SuperAdminAdsPanel
            initialAds={data.advertisements}
            initialOrientation={data.dashboardAdOrientation}
            onNotice={setNotice}
          />
        )}

        {/* AUDIT LOGS & DB/STORAGE HEALTH */}
        {activeTab === "audit_health" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {data.dbHealth.map((item) => (
                <div key={item.table} className="card-surface p-4">
                  <div className="text-xs font-mono text-[#5B6B82]">{item.table}</div>
                  <div className="text-xl font-bold text-[#10243E] mt-1">
                    {item.count} rows
                  </div>
                </div>
              ))}
            </div>

            <div className="card-surface p-6 space-y-3">
              <h3 className="text-base font-bold text-[#10243E] flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#2563EB]" />
                Storage Buckets Configured (8)
              </h3>
              <div className="flex flex-wrap gap-2 text-xs">
                {[
                  "property-public (Public)",
                  "owner-private (Private)",
                  "tenant-private (Private)",
                  "broker-private (Private)",
                  "identity-documents (Private)",
                  "ownership-documents (Private)",
                  "agreements (Private)",
                  "profile-images (Private)",
                ].map((b) => (
                  <span
                    key={b}
                    className="px-3 py-1.5 rounded-lg bg-[#F7F9FC] border border-[#DCE5F2] font-mono text-[#10243E]"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            <div className="card-surface p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#10243E]">
                  Immutable Audit Logs ({filteredAudits.length})
                </h3>
                <input
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Filter by action or resource..."
                  className="h-9 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
                />
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {filteredAudits.map((a) => (
                  <div
                    key={a.id}
                    className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-mono font-bold text-[#2563EB]">
                      {a.action}
                    </span>
                    <span className="text-[#10243E]">
                      Role: {a.actorRole || "system"} · {a.resourceType}
                    </span>
                    <span className="text-[#5B6B82]">{formatDateIN(a.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
