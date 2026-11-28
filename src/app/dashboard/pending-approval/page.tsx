import { redirect } from "next/navigation";
import Link from "next/link";
import { Clock, LogOut, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/local-db/server";
import { getAuthenticatedContext } from "@/lib/auth/session";
import { getDashboardPathForRole } from "@/lib/auth/roles";
import { loadPlatformTaxonomies } from "@/lib/data/taxonomies";
import { PendingBrokerClient } from "@/components/dashboard/broker/PendingBrokerClient";

export default async function PendingBrokerApprovalPage() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    redirect("/login");
  }

  if (ctx.role !== "broker") {
    redirect(getDashboardPathForRole(ctx.role));
  }

  if (ctx.brokerApprovalStatus === "approved") {
    redirect("/dashboard/broker");
  }

  const supabase = await createClient();
  const taxonomies = await loadPlatformTaxonomies();

  const { data: prof } = await supabase
    .from("profiles")
    .select("full_name, mobile, avatar_path")
    .eq("id", ctx.userId)
    .maybeSingle();

  const { data: brok } = await supabase
    .from("broker_profiles")
    .select(
      "business_name, business_address, service_location_ids, experience_years, property_specialization, rera_registration_number, identity_doc_path, business_doc_path, declaration_accepted, approval_status"
    )
    .eq("user_id", ctx.userId)
    .maybeSingle();

  const status = brok?.approval_status || ctx.brokerApprovalStatus || "pending";

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F7F9FC] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="card-surface p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold">
              <Clock className="w-3.5 h-3.5" />
              <span>Broker Application Status: {status.toUpperCase()}</span>
            </div>
            <h1 className="text-2xl font-bold text-[#10243E]">
              Complete Broker Onboarding &amp; Await Admin Approval
            </h1>
            <p className="text-xs sm:text-sm text-[#5B6B82]">
              Only administrator-approved brokers receive access to the Broker
              Dashboard.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/properties"
              className="px-4 py-2 rounded-xl border border-[#DCE5F2] bg-white text-xs font-semibold text-[#10243E]"
            >
              Marketplace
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

        {(status === "rejected" || status === "suspended") && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
            <span>
              Your broker account is currently marked <strong>{status}</strong>.
              Please contact Operations Support for clarification.
            </span>
          </div>
        )}

        <PendingBrokerClient
          dbConnected={taxonomies.fromDatabase}
          locations={taxonomies.locations}
          initialData={{
            email: ctx.email,
            fullName: prof?.full_name || ctx.fullName,
            mobile: prof?.mobile || "",
            avatarPath: prof?.avatar_path || null,
            businessName: brok?.business_name || "",
            businessAddress: brok?.business_address || "",
            serviceLocationIds: brok?.service_location_ids || [],
            experienceYears: brok?.experience_years ?? 0,
            propertySpecialization:
              brok?.property_specialization || "Residential & Commercial",
            reraRegistrationNumber: brok?.rera_registration_number || "",
            identityDocPath: brok?.identity_doc_path || "",
            businessDocPath: brok?.business_doc_path || "",
            declarationAccepted: Boolean(brok?.declaration_accepted),
            approvalStatus: status,
          }}
        />
      </div>
    </div>
  );
}
