import { createClient } from "@/lib/local-db/server";
import { requireRole } from "@/lib/auth/session";
import { AppRole } from "@/lib/auth/roles";
import {
  SuperAdminDashboardClient,
  SuperAdminDashboardData,
} from "@/components/dashboard/super-admin/SuperAdminDashboardClient";
import {
  loadAllAdvertisements,
  loadDashboardAdOrientation,
} from "@/lib/data/advertisements";

export default async function SuperAdminDashboardPage() {
  const ctx = await requireRole(["super_admin"]);
  const supabase = await createClient();

  const [
    usersRes,
    settingsRes,
    auditRes,
    propCount,
    enqCount,
    dealCount,
    ledgerCount,
    advertisements,
    dashboardAdOrientation,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, is_active, created_at, user_roles(role, is_primary)")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("system_settings").select("key, value, description"),
    supabase
      .from("audit_logs")
      .select("id, action, actor_role, resource_type, resource_id, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.from("properties").select("id", { count: "exact", head: true }),
    supabase.from("enquiries").select("id", { count: "exact", head: true }),
    supabase.from("deals").select("id", { count: "exact", head: true }),
    supabase.from("financial_ledger").select("id", { count: "exact", head: true }),
    loadAllAdvertisements(),
    loadDashboardAdOrientation(),
  ]);

  const users: SuperAdminDashboardData["users"] = (usersRes.data || []).map((u) => {
    const roles = Array.isArray(u.user_roles) ? u.user_roles : [];
    const primary =
      roles.find((r) => (r as { is_primary?: boolean }).is_primary) || roles[0];
    return {
      id: u.id,
      fullName: u.full_name,
      email: u.email,
      role: ((primary as { role?: AppRole } | undefined)?.role || "tenant") as AppRole,
      isActive: u.is_active,
      createdAt: u.created_at,
    };
  });

  const data: SuperAdminDashboardData = {
    fullName: ctx.fullName,
    email: ctx.email,
    serviceRoleConfigured: true,
    integrations: {
      emailConfigured: Boolean(process.env.EMAIL_PROVIDER && process.env.EMAIL_API_KEY),
      smsConfigured: Boolean(process.env.SMS_PROVIDER && process.env.SMS_API_KEY),
      turnstileConfigured: Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY),
    },
    users,
    settings: (settingsRes.data || []).map((s) => ({
      key: s.key,
      value: (s.value as Record<string, unknown>) || {},
      description: s.description,
    })),
    auditLogs: (auditRes.data || []).map((a) => ({
      id: a.id,
      action: a.action,
      actorRole: a.actor_role,
      resourceType: a.resource_type,
      resourceId: a.resource_id,
      createdAt: a.created_at,
    })),
    dbHealth: [
      { table: "profiles", count: users.length },
      { table: "properties", count: propCount.count || 0 },
      { table: "enquiries", count: enqCount.count || 0 },
      { table: "deals", count: dealCount.count || 0 },
      { table: "financial_ledger", count: ledgerCount.count || 0 },
    ],
    advertisements,
    dashboardAdOrientation,
  };

  return <SuperAdminDashboardClient data={data} />;
}
