import { createClient } from "@/lib/local-db/server";
import { requireRole } from "@/lib/auth/session";
import { AppRole } from "@/lib/auth/roles";
import { getLocalDb } from "@/lib/local-db/store";
import {
  SuperAdminDashboardClient,
  SuperAdminDashboardData,
} from "@/components/dashboard/super-admin/SuperAdminDashboardClient";
import {
  loadAllAdvertisements,
  loadDashboardAdOrientation,
  loadPlatformGovernance,
} from "@/lib/data/advertisements";
import { BuilderLogoItem, loadAllBuilderLogos } from "@/lib/data/builder-logos";
import {
  CrmLeadItem,
  LeadStage,
  RegionalAdminAssignmentItem,
  RolePermissionEntry,
  SubscriptionPlanItem,
  UserSubscriptionItem,
} from "@/lib/crm/enterprise-types";

export const dynamic = "force-dynamic";

export default async function SuperAdminDashboardPage() {
  const ctx = await requireRole(["super_admin"]);
  const supabase = await createClient();
  const localDb = getLocalDb();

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
    governance,
    builderLogos,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "id, full_name, email, mobile, is_active, is_locked, email_verified, mobile_verified, last_login_at, created_at, user_roles(role, is_primary)"
      )
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("system_settings").select("key, value, description"),
    supabase
      .from("audit_logs")
      .select("id, action, actor_role, resource_type, resource_id, created_at")
      .order("created_at", { ascending: false })
      .limit(80),
    supabase.from("properties").select("id", { count: "exact", head: true }),
    supabase.from("enquiries").select("id", { count: "exact", head: true }),
    supabase.from("deals").select("id", { count: "exact", head: true }),
    supabase.from("financial_ledger").select("id", { count: "exact", head: true }),
    loadAllAdvertisements(),
    loadDashboardAdOrientation(),
    loadPlatformGovernance(),
    loadAllBuilderLogos(),
  ]);

  const users: SuperAdminDashboardData["users"] = (usersRes.data || []).map((u) => {
    const roles = Array.isArray(u.user_roles) ? u.user_roles : [];
    const primary =
      roles.find((r) => (r as { is_primary?: boolean }).is_primary) || roles[0];
    return {
      id: u.id,
      fullName: u.full_name,
      email: u.email,
      mobile: u.mobile || null,
      role: ((primary as { role?: AppRole } | undefined)?.role || "tenant") as AppRole,
      isActive: u.is_active !== false,
      isLocked: Boolean(u.is_locked),
      emailVerified: Boolean(u.email_verified),
      mobileVerified: Boolean(u.mobile_verified),
      lastLoginAt: u.last_login_at ? String(u.last_login_at) : null,
      createdAt: u.created_at,
    };
  });

  const subscriptionPlans: SubscriptionPlanItem[] = (
    localDb.subscription_plans || []
  ).map((p) => ({
    id: String(p.id),
    code: String(p.code),
    name: String(p.name),
    billingLabel: String(p.billing_label),
    durationMonths: Number(p.duration_months),
    priceInr: Number(p.price_inr),
    gstPercentage: Number(p.gst_percentage),
    maxActiveListings: Number(p.max_active_listings),
    maxMonthlyAds: Number(p.max_monthly_ads),
    maxTeamMembers: Number(p.max_team_members),
    featuredEligible: Boolean(p.featured_eligible),
    isActive: p.is_active !== false,
    isRecommended: Boolean(p.is_recommended),
    benefits: Array.isArray(p.benefits) ? p.benefits.map(String) : [],
  }));

  const userSubscriptions: UserSubscriptionItem[] = (
    localDb.user_subscriptions || []
  ).map((s) => ({
    id: String(s.id),
    userId: String(s.user_id),
    userName: String(s.user_name),
    userEmail: String(s.user_email),
    planId: String(s.plan_id),
    planName: String(s.plan_name),
    status: s.status as UserSubscriptionItem["status"],
    startDate: String(s.start_date),
    endDate: String(s.end_date),
    amountPaidInr: Number(s.amount_paid_inr),
    gstAmountInr: Number(s.gst_amount_inr),
    discountAppliedInr: Number(s.discount_applied_inr),
    paymentMode: s.payment_mode as UserSubscriptionItem["paymentMode"],
    invoiceNumber: String(s.invoice_number),
  }));

  const subscriptionPayments = (localDb.subscription_payments || []).map((p) => ({
    id: String(p.id),
    invoiceNumber: String(p.invoice_number),
    userName: String(p.user_name),
    planName: String(p.plan_name),
    amountInr: Number(p.amount_inr),
    gstAmountInr: Number(p.gst_amount_inr),
    discountInr: Number(p.discount_inr),
    paymentMode: String(p.payment_mode),
    paidAt: String(p.paid_at),
  }));

  const crmLeads: CrmLeadItem[] = (localDb.crm_leads || []).map((l) => ({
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

  const regionalAssignments: RegionalAdminAssignmentItem[] = (
    localDb.regional_admin_assignments || []
  ).map((a) => ({
    id: String(a.id),
    userId: String(a.user_id),
    adminName: String(a.admin_name),
    adminEmail: String(a.admin_email),
    regionSlugs: Array.isArray(a.region_slugs) ? a.region_slugs.map(String) : [],
    userLimit: Number(a.user_limit ?? 500),
    canApproveAds: Boolean(a.can_approve_ads),
    canApproveListings: a.can_approve_listings !== false,
    isActive: a.is_active !== false,
  }));

  const rolePermissions: RolePermissionEntry[] = (
    localDb.role_permissions || []
  ).map((p) => ({
    id: String(p.id),
    role: String(p.role),
    module: String(p.module),
    actions: (p.actions as RolePermissionEntry["actions"]) || {},
  }));

  const brokerageStats = {
    totalExpected: (localDb.brokerage_entries || []).reduce(
      (s, b) => s + Number(b.final_payable_amount ?? 0),
      0
    ),
    totalCollected: (localDb.brokerage_entries || []).reduce(
      (s, b) => s + Number(b.amount_received ?? 0),
      0
    ),
    totalPending: (localDb.brokerage_entries || []).reduce(
      (s, b) => s + Number(b.balance_amount ?? 0),
      0
    ),
    totalWaived: (localDb.brokerage_entries || []).reduce(
      (s, b) => s + Number(b.discount_amount ?? 0) + Number(b.waiver_amount ?? 0),
      0
    ),
    entriesCount: (localDb.brokerage_entries || []).length,
  };

  const propertiesSummary = (localDb.properties || [])
    .filter((p) => !p.deleted_at)
    .slice(0, 30)
    .map((p) => ({
      id: String(p.id),
      propertyCode: String(p.property_code),
      title: String(p.title),
      displayLocality: String(p.display_locality),
      monthlyRent: Number(p.monthly_rent ?? 0),
      status: String(p.status),
    }));

  const loginHistory = (localDb.login_history || []).slice(0, 30).map((h) => ({
    id: String(h.id),
    email: String(h.email),
    role: String(h.role),
    channel: String(h.channel || "localhost-web"),
    createdAt: String(h.created_at),
  }));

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
      { table: "advertisements", count: advertisements.length },
      { table: "crm_leads", count: crmLeads.length },
      { table: "subscriptions", count: userSubscriptions.length },
    ],
    advertisements,
    dashboardAdOrientation,
    governance,
    subscriptionPlans,
    userSubscriptions,
    subscriptionPayments,
    crmLeads,
    regionalAssignments,
    rolePermissions,
    brokerageStats,
    propertiesSummary,
    loginHistory,
    builderLogos: builderLogos as BuilderLogoItem[],
  };

  return <SuperAdminDashboardClient data={data} />;
}
