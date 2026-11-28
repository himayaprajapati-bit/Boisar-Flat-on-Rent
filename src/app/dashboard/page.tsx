import { redirect } from "next/navigation";
import { getAuthenticatedContext } from "@/lib/auth/session";
import { getDashboardPathForRole } from "@/lib/auth/roles";

export default async function DashboardIndexPage() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    redirect("/login");
  }
  if (ctx.role === "broker" && ctx.brokerApprovalStatus !== "approved") {
    redirect("/dashboard/pending-approval");
  }
  redirect(getDashboardPathForRole(ctx.role));
}
