import { redirect } from "next/navigation";
import { createClient } from "@/lib/local-db/server";
import {
  AppRole,
  getDashboardPathForRole,
} from "@/lib/auth/roles";

export interface AuthenticatedContext {
  userId: string;
  email: string;
  fullName: string;
  role: AppRole;
  brokerApprovalStatus?: "pending" | "approved" | "rejected" | "suspended";
}

export async function getAuthenticatedContext(): Promise<AuthenticatedContext | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("role, is_primary")
    .eq("user_id", user.id);

  const role = (
    roleRows?.find((r) => r.is_primary)?.role ||
    roleRows?.[0]?.role ||
    user.user_metadata?.requested_role ||
    "tenant"
  ) as AppRole;

  let brokerApprovalStatus: AuthenticatedContext["brokerApprovalStatus"];
  if (role === "broker") {
    const { data: broker } = await supabase
      .from("broker_profiles")
      .select("approval_status")
      .eq("user_id", user.id)
      .maybeSingle();
    brokerApprovalStatus = broker?.approval_status ?? "pending";
  }

  return {
    userId: user.id,
    email: profile?.email || user.email || "",
    fullName:
      profile?.full_name ||
      (user.user_metadata?.full_name as string | undefined) ||
      user.email?.split("@")[0] ||
      "User",
    role,
    brokerApprovalStatus,
  };
}

export async function requireRole(
  allowedRoles: AppRole[],
  options?: { requireApprovedBroker?: boolean }
): Promise<AuthenticatedContext> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    redirect("/login");
  }

  if (
    ctx.role === "broker" &&
    options?.requireApprovedBroker !== false &&
    ctx.brokerApprovalStatus !== "approved"
  ) {
    redirect("/dashboard/pending-approval");
  }

  if (!allowedRoles.includes(ctx.role) && ctx.role !== "super_admin") {
    redirect(getDashboardPathForRole(ctx.role));
  }

  return ctx;
}
