import { createClient } from "@/lib/local-db/server";
import { requireRole } from "@/lib/auth/session";
import {
  OwnerDashboardClient,
  OwnerDashboardData,
} from "@/components/dashboard/owner/OwnerDashboardClient";
import { loadDashboardVisualContext } from "@/lib/data/advertisements";

export default async function OwnerDashboardPage() {
  const ctx = await requireRole(["owner"]);
  const supabase = await createClient();

  let dbConnected = true;
  let profileRow: {
    full_name?: string;
    mobile?: string | null;
    preferred_contact_method?: string | null;
    avatar_path?: string | null;
    email_verified?: boolean;
    mobile_verified?: boolean;
  } | null = null;

  let ownerRow: {
    id?: string;
    residential_address?: string | null;
    identity_doc_path?: string | null;
    ownership_proof_path?: string | null;
    declaration_accepted?: boolean;
    kyc_verified?: boolean;
  } | null = null;

  const { data: prof, error: profErr } = await supabase
    .from("profiles")
    .select(
      "full_name, mobile, preferred_contact_method, avatar_path, email_verified, mobile_verified"
    )
    .eq("id", ctx.userId)
    .maybeSingle();

  if (profErr) {
    dbConnected = false;
  } else {
    profileRow = prof;
    const { data: own } = await supabase
      .from("owner_profiles")
      .select(
        "id, residential_address, identity_doc_path, ownership_proof_path, declaration_accepted, kyc_verified"
      )
      .eq("user_id", ctx.userId)
      .maybeSingle();
    ownerRow = own;
  }

  let properties: OwnerDashboardData["properties"] = [];
  let enquiries: OwnerDashboardData["enquiries"] = [];
  let deals: OwnerDashboardData["deals"] = [];
  let brokerageEntries: OwnerDashboardData["brokerageEntries"] = [];
  let notifications: OwnerDashboardData["notifications"] = [];

  if (dbConnected) {
    const { data: ownerProps } = await supabase
      .from("properties")
      .select("id, property_code, title, display_locality, monthly_rent, status, created_at")
      .eq("submitted_by_user_id", ctx.userId)
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    const ownerPropIds = (ownerProps || []).map((p) => String(p.id));

    const [enqRes, dealRes, brokRes, notifRes] = await Promise.all([
      ownerPropIds.length > 0
        ? supabase
            .from("enquiries")
            .select("id, enquiry_code, status, preferred_visit_date, created_at, properties(title)")
            .in("property_id", ownerPropIds)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: [] }),
      ownerRow?.id
        ? supabase
            .from("deals")
            .select("id, deal_code, status, updated_at, properties(title), deal_terms(agreed_monthly_rent)")
            .eq("owner_id", ownerRow.id)
            .order("updated_at", { ascending: false })
        : ownerPropIds.length > 0
        ? supabase
            .from("deals")
            .select("id, deal_code, status, updated_at, properties(title), deal_terms(agreed_monthly_rent)")
            .in("property_id", ownerPropIds)
            .order("updated_at", { ascending: false })
        : Promise.resolve({ data: [] }),
      supabase
        .from("brokerage_entries")
        .select(
          "id, original_amount, discount_amount, waiver_amount, final_payable_amount, amount_received, balance_amount, collection_status, deals(deal_code)"
        )
        .eq("party_user_id", ctx.userId)
        .eq("party_type", "owner"),
      supabase
        .from("notifications")
        .select("id, title, body, created_at, read_at")
        .eq("user_id", ctx.userId)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    const propRes = { data: ownerProps };

    if (propRes.data) {
      properties = propRes.data.map((p) => ({
        id: p.id,
        propertyCode: p.property_code,
        title: p.title,
        displayLocality: p.display_locality,
        monthlyRent: Number(p.monthly_rent),
        status: p.status,
        createdAt: p.created_at,
      }));
    }

    if (enqRes.data) {
      enquiries = enqRes.data.map((e) => {
        const prop = Array.isArray(e.properties) ? e.properties[0] : e.properties;
        return {
          id: e.id,
          enquiryCode: e.enquiry_code,
          propertyTitle: (prop as { title?: string } | null)?.title || "Property",
          status: e.status,
          preferredVisitDate: e.preferred_visit_date,
          createdAt: e.created_at,
        };
      });
    }

    if (dealRes.data) {
      deals = dealRes.data.map((d) => {
        const prop = Array.isArray(d.properties) ? d.properties[0] : d.properties;
        const terms = Array.isArray(d.deal_terms) ? d.deal_terms[0] : d.deal_terms;
        return {
          id: d.id,
          dealCode: d.deal_code,
          propertyTitle: (prop as { title?: string } | null)?.title || "Property",
          status: d.status,
          agreedRent: (terms as { agreed_monthly_rent?: number } | null)?.agreed_monthly_rent
            ? Number((terms as { agreed_monthly_rent?: number }).agreed_monthly_rent)
            : null,
          updatedAt: d.updated_at,
        };
      });
    }

    if (brokRes.data) {
      brokerageEntries = brokRes.data.map((b) => {
        const deal = Array.isArray(b.deals) ? b.deals[0] : b.deals;
        return {
          id: b.id,
          dealCode: (deal as { deal_code?: string } | null)?.deal_code || "Deal",
          originalAmount: Number(b.original_amount),
          discountAmount: Number(b.discount_amount),
          waiverAmount: Number(b.waiver_amount),
          finalPayable: Number(b.final_payable_amount),
          amountReceived: Number(b.amount_received),
          balanceAmount: Number(b.balance_amount),
          collectionStatus: b.collection_status,
        };
      });
    }

    if (notifRes.data) {
      notifications = notifRes.data.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        createdAt: n.created_at,
        readAt: n.read_at,
      }));
    }
  }

  const preferred =
    profileRow?.preferred_contact_method === "whatsapp" ||
    profileRow?.preferred_contact_method === "email"
      ? profileRow.preferred_contact_method
      : "phone";

  const visualCtx = await loadDashboardVisualContext(
    supabase,
    profileRow?.avatar_path
  );

  const data: OwnerDashboardData = {
    fullName: profileRow?.full_name || ctx.fullName,
    email: ctx.email,
    avatarUrl: visualCtx.avatarUrl,
    dashboardAds: visualCtx.dashboardAds,
    dashboardAdOrientation: visualCtx.dashboardAdOrientation,
    kycVerified: Boolean(ownerRow?.kyc_verified),
    onboardingComplete: Boolean(
      ownerRow?.declaration_accepted &&
        ownerRow?.identity_doc_path &&
        ownerRow?.ownership_proof_path
    ),
    smsConfigured: Boolean(process.env.SMS_PROVIDER && process.env.SMS_API_KEY),
    dbConnected,
    initialOnboarding: {
      email: ctx.email,
      emailVerified: Boolean(profileRow?.email_verified),
      mobileVerified: Boolean(profileRow?.mobile_verified),
      fullName: profileRow?.full_name || ctx.fullName,
      mobile: profileRow?.mobile || "",
      preferredContactMethod: preferred,
      avatarPath: profileRow?.avatar_path || null,
      residentialAddress: ownerRow?.residential_address || "",
      identityDocPath: ownerRow?.identity_doc_path || "",
      ownershipProofPath: ownerRow?.ownership_proof_path || "",
      declarationAccepted: Boolean(ownerRow?.declaration_accepted),
    },
    properties,
    enquiries,
    deals,
    brokerageEntries,
    notifications,
  };

  return <OwnerDashboardClient data={data} />;
}
