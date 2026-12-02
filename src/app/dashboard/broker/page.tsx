import { createClient } from "@/lib/local-db/server";
import { requireRole } from "@/lib/auth/session";
import { loadPlatformTaxonomies } from "@/lib/data/taxonomies";
import {
  BrokerDashboardClient,
  BrokerDashboardData,
} from "@/components/dashboard/broker/BrokerDashboardClient";
import { loadDashboardVisualContext } from "@/lib/data/advertisements";

export default async function BrokerDashboardPage() {
  const ctx = await requireRole(["broker"], { requireApprovedBroker: true });
  const supabase = await createClient();
  const taxonomies = await loadPlatformTaxonomies();

  const [profRes, brokRes, propRes, notifRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, mobile, avatar_path")
      .eq("id", ctx.userId)
      .maybeSingle(),
    supabase
      .from("broker_profiles")
      .select(
        "business_name, business_address, service_location_ids, experience_years, property_specialization, rera_registration_number, identity_doc_path, business_doc_path, declaration_accepted, approval_status"
      )
      .eq("user_id", ctx.userId)
      .maybeSingle(),
    supabase
      .from("properties")
      .select("id, property_code, title, display_locality, monthly_rent, status")
      .eq("submitted_by_user_id", ctx.userId)
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("notifications")
      .select("id, title, body, created_at")
      .eq("user_id", ctx.userId)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const brokerPropertyIds = (propRes.data || []).map((p) => String(p.id));
  const enqRes =
    brokerPropertyIds.length > 0
      ? await supabase
          .from("enquiries")
          .select("id, enquiry_code, status, preferred_visit_date, properties(title)")
          .in("property_id", brokerPropertyIds)
          .order("created_at", { ascending: false })
      : { data: [] };

  const prof = profRes.data;
  const brok = brokRes.data;
  const visualCtx = await loadDashboardVisualContext(
    supabase,
    prof?.avatar_path
  );

  const data: BrokerDashboardData = {
    fullName: prof?.full_name || ctx.fullName,
    email: ctx.email,
    avatarUrl: visualCtx.avatarUrl,
    dashboardAds: visualCtx.dashboardAds,
    dashboardAdOrientation: visualCtx.dashboardAdOrientation,
    businessName: brok?.business_name || "",
    dbConnected: taxonomies.fromDatabase && !profRes.error,
    locations: taxonomies.locations,
    initialOnboarding: {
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
      approvalStatus: brok?.approval_status || "approved",
    },
    listings: (propRes.data || []).map((p) => ({
      id: p.id,
      propertyCode: p.property_code,
      title: p.title,
      displayLocality: p.display_locality,
      monthlyRent: Number(p.monthly_rent),
      status: p.status,
    })),
    enquiries: (enqRes.data || []).map((e) => {
      const prop = Array.isArray(e.properties) ? e.properties[0] : e.properties;
      return {
        id: e.id,
        enquiryCode: e.enquiry_code,
        propertyTitle: (prop as { title?: string } | null)?.title || "Property",
        status: e.status,
        preferredVisitDate: e.preferred_visit_date,
      };
    }),
    notifications: (notifRes.data || []).map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      createdAt: n.created_at,
    })),
  };

  return <BrokerDashboardClient data={data} />;
}
