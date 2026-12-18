export const ALL_ROLES = [
  "owner",
  "tenant",
  "broker",
  "field_agent",
  "operations_admin",
  "regional_admin",
  "admin",
  "super_admin",
] as const;

export type AppRole = (typeof ALL_ROLES)[number];

export const PUBLIC_SIGNUP_ROLES = ["owner", "tenant", "broker"] as const;
export type PublicSignupRole = (typeof PUBLIC_SIGNUP_ROLES)[number];

export const PRIVILEGED_ROLES = [
  "field_agent",
  "operations_admin",
  "regional_admin",
  "admin",
  "super_admin",
] as const;

export const ROLE_LABELS: Record<AppRole, string> = {
  owner: "Property Owner",
  tenant: "Tenant",
  broker: "Agent / Broker",
  field_agent: "Field Agent",
  operations_admin: "Operations Admin",
  regional_admin: "Regional Admin",
  admin: "Administrator",
  super_admin: "Super Admin",
};

export const ROLE_DASHBOARD_PATHS: Record<AppRole, string> = {
  owner: "/dashboard/owner",
  tenant: "/dashboard/tenant",
  broker: "/dashboard/broker",
  field_agent: "/dashboard/agent",
  operations_admin: "/dashboard/operations",
  regional_admin: "/dashboard/regional",
  admin: "/dashboard/admin",
  super_admin: "/dashboard/super-admin",
};

export function sanitizePublicSignupRole(input?: string | null): PublicSignupRole {
  if (input === "owner" || input === "tenant" || input === "broker") {
    return input;
  }
  return "tenant";
}

export function getDashboardPathForRole(role?: string | null): string {
  if (role && role in ROLE_DASHBOARD_PATHS) {
    return ROLE_DASHBOARD_PATHS[role as AppRole];
  }
  return "/dashboard/tenant";
}

export function canAccessDashboardSegment(role: AppRole, pathname: string): boolean {
  if (pathname === "/dashboard" || pathname === "/dashboard/pending-approval") {
    return true;
  }
  const expectedPrefix = ROLE_DASHBOARD_PATHS[role];
  if (pathname.startsWith(expectedPrefix)) {
    return true;
  }
  if (role === "super_admin") {
    return true;
  }
  return false;
}
