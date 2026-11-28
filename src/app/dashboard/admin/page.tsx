import { createClient } from "@/lib/local-db/server";
import { requireRole } from "@/lib/auth/session";
import { ROLE_LABELS } from "@/lib/auth/roles";
import {
  AdminDashboardClient,
  AdminDashboardData,
} from "@/components/dashboard/admin/AdminDashboardClient";

export default async function AdminDashboardPage() {
  const ctx = await requireRole(["admin"]);
  const supabase = await createClient();

  let dbConnected = true;
  let properties: AdminDashboardData["properties"] = [];
  let locations: AdminDashboardData["locations"] = [];
  let categories: AdminDashboardData["categories"] = [];
  let brokers: AdminDashboardData["brokers"] = [];

  const [propRes, locRes, catRes, brokRes, rulesRes, offersRes, dealsRes, entriesRes, colRes, ownerCountRes, tenantCountRes, agentCountRes, enqRes, apptRes, auditRes, blogRes] =
    await Promise.all([
      supabase
        .from("properties")
        .select(
          "id, property_code, title, segment, display_locality, monthly_rent, status, moderation_notes, created_at, property_categories(name)"
        )
        .is("deleted_at", null)
        .order("created_at", { ascending: false }),
      supabase
        .from("locations")
        .select("id, name, slug, level, parent_id, sort_order, is_active")
        .is("deleted_at", null)
        .order("level", { ascending: true })
        .order("sort_order", { ascending: true }),
      supabase
        .from("property_categories")
        .select("id, name, slug, segment, description, sort_order, is_active")
        .is("deleted_at", null)
        .order("sort_order", { ascending: true }),
      supabase
        .from("broker_profiles")
        .select(
          "id, business_name, approval_status, rera_registration_number, experience_years, profiles!broker_profiles_user_id_fkey(full_name, email)"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("brokerage_rules")
        .select("id, rule_name, applicable_party, brokerage_type, is_default, is_active")
        .order("created_at", { ascending: false }),
      supabase
        .from("offers")
        .select(
          "id, offer_name, applicable_party, discount_percentage, fixed_amount, is_active"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("deals")
        .select(
          "id, deal_code, status, properties(title, monthly_rent), deal_terms(agreed_monthly_rent)"
        )
        .is("deleted_at", null)
        .order("created_at", { ascending: false }),
      supabase
        .from("brokerage_entries")
        .select(
          "id, party_type, brokerage_type, original_amount, discount_amount, waiver_amount, final_payable_amount, amount_received, balance_amount, collection_status, deals(deal_code)"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("cash_collections")
        .select(
          "id, amount, collection_date, reconciled, deals(deal_code), receipts(id, receipt_number)"
        )
        .order("created_at", { ascending: false }),
      supabase.from("owner_profiles").select("id", { count: "exact", head: true }),
      supabase.from("tenant_profiles").select("id", { count: "exact", head: true }),
      supabase
        .from("agent_profiles")
        .select("id", { count: "exact", head: true })
        .eq("is_available", true),
      supabase
        .from("enquiries")
        .select("id, enquiry_code, status, created_at")
        .order("created_at", { ascending: false })
        .limit(10),
      supabase.from("appointments").select("id, status"),
      supabase
        .from("audit_logs")
        .select("id, action, resource_type, created_at")
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("blog_posts")
        .select("id, slug, title, category, excerpt, is_published, published_at")
        .is("deleted_at", null)
        .order("created_at", { ascending: false }),
    ]);

  if (propRes.error && locRes.error) {
    dbConnected = false;
  }

  if (propRes.data) {
    properties = propRes.data.map((p) => ({
      id: p.id,
      propertyCode: p.property_code,
      title: p.title,
      segment: p.segment,
      displayLocality: p.display_locality,
      monthlyRent: Number(p.monthly_rent),
      status: p.status,
      moderationNotes: p.moderation_notes,
      createdAt: p.created_at,
    }));
  }

  if (locRes.data) {
    locations = locRes.data.map((l) => ({
      id: l.id,
      name: l.name,
      slug: l.slug,
      level: l.level as "state" | "city" | "locality",
      parentId: l.parent_id,
      sortOrder: l.sort_order,
      isActive: l.is_active,
    }));
  }

  if (catRes.data) {
    categories = catRes.data.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      segment: c.segment as "residential" | "commercial",
      description: c.description,
      sortOrder: c.sort_order,
      isActive: c.is_active,
    }));
  }

  if (brokRes.data) {
    brokers = brokRes.data.map((b) => {
      const prof = Array.isArray(b.profiles) ? b.profiles[0] : b.profiles;
      const p = prof as { full_name?: string; email?: string } | null;
      return {
        id: b.id,
        businessName: b.business_name,
        approvalStatus: b.approval_status,
        reraNumber: b.rera_registration_number,
        experienceYears: b.experience_years,
        ownerName: p?.full_name || "Broker",
        ownerEmail: p?.email || "",
      };
    });
  }

  const brokerage: AdminDashboardData["brokerage"] = {
    rules: (rulesRes.data || []).map((r) => ({
      id: r.id,
      ruleName: r.rule_name,
      applicableParty: r.applicable_party,
      brokerageType: r.brokerage_type,
      isDefault: r.is_default,
      isActive: r.is_active,
    })),
    offers: (offersRes.data || []).map((o) => ({
      id: o.id,
      offerName: o.offer_name,
      applicableParty: o.applicable_party,
      discountPercentage: o.discount_percentage
        ? Number(o.discount_percentage)
        : null,
      fixedAmount: o.fixed_amount ? Number(o.fixed_amount) : null,
      isActive: o.is_active,
    })),
    deals: (dealsRes.data || []).map((d) => {
      const prop = Array.isArray(d.properties) ? d.properties[0] : d.properties;
      const terms = Array.isArray(d.deal_terms) ? d.deal_terms[0] : d.deal_terms;
      const p = prop as { title?: string; monthly_rent?: number } | null;
      const t = terms as { agreed_monthly_rent?: number } | null;
      return {
        id: d.id,
        dealCode: d.deal_code,
        propertyTitle: p?.title || "Property",
        monthlyRent: Number(t?.agreed_monthly_rent || p?.monthly_rent || 0),
      };
    }),
    entries: (entriesRes.data || []).map((e) => {
      const d = Array.isArray(e.deals) ? e.deals[0] : e.deals;
      return {
        id: e.id,
        dealCode: (d as { deal_code?: string } | null)?.deal_code || "Deal",
        partyType: e.party_type as "owner" | "tenant",
        brokerageType: e.brokerage_type,
        originalAmount: Number(e.original_amount),
        discountAmount: Number(e.discount_amount),
        waiverAmount: Number(e.waiver_amount),
        finalPayable: Number(e.final_payable_amount),
        amountReceived: Number(e.amount_received),
        balanceAmount: Number(e.balance_amount),
        collectionStatus: e.collection_status,
      };
    }),
    collections: (colRes.data || []).map((c) => {
      const d = Array.isArray(c.deals) ? c.deals[0] : c.deals;
      const r = Array.isArray(c.receipts) ? c.receipts[0] : c.receipts;
      const rcp = r as { id?: string; receipt_number?: string } | null;
      return {
        id: c.id,
        dealCode: (d as { deal_code?: string } | null)?.deal_code || "Deal",
        amount: Number(c.amount),
        collectionDate: c.collection_date,
        reconciled: Boolean(c.reconciled),
        receiptId: rcp?.id || null,
        receiptNumber: rcp?.receipt_number || null,
      };
    }),
  };

  const locCounts = new Map<string, number>();
  const catCounts = new Map<string, number>();
  for (const p of propRes.data || []) {
    locCounts.set(p.display_locality, (locCounts.get(p.display_locality) || 0) + 1);
    const cat = Array.isArray(p.property_categories)
      ? p.property_categories[0]
      : p.property_categories;
    const catName = (cat as { name?: string } | null)?.name || "Other";
    catCounts.set(catName, (catCounts.get(catName) || 0) + 1);
  }

  const allDeals = dealsRes.data || [];
  const allAppts = apptRes.data || [];
  const allEnqs = enqRes.data || [];
  const brokeragePending = brokerage.entries.reduce(
    (sum, e) => sum + e.balanceAmount,
    0
  );
  const brokerageCollected = brokerage.entries.reduce(
    (sum, e) => sum + e.amountReceived,
    0
  );
  const cashOutstanding = brokerage.collections
    .filter((c) => !c.reconciled)
    .reduce((sum, c) => sum + c.amount, 0);

  const analytics: AdminDashboardData["analytics"] = {
    totalOwners: ownerCountRes.count || 0,
    totalTenants: tenantCountRes.count || 0,
    totalBrokers: brokers.length,
    activeAgents: agentCountRes.count || 0,
    newEnquiries: allEnqs.filter((e) => e.status === "New").length,
    upcomingVisits: allAppts.filter(
      (a) => a.status === "scheduled" || a.status === "rescheduled"
    ).length,
    completedVisits: allAppts.filter((a) => a.status === "completed").length,
    dealsNegotiation: allDeals.filter((d) => d.status === "Negotiation").length,
    dealsConfirmed: allDeals.filter((d) => d.status === "Confirmed").length,
    dealsClosed: allDeals.filter((d) => d.status === "Closed").length,
    brokeragePending,
    brokerageCollected,
    cashOutstanding,
    locationChart: Array.from(locCounts.entries())
      .slice(0, 8)
      .map(([name, listings]) => ({ name, listings })),
    categoryChart: Array.from(catCounts.entries())
      .slice(0, 8)
      .map(([name, listings]) => ({ name, listings })),
    recentEnquiries: allEnqs.map((e) => ({
      id: e.id,
      code: e.enquiry_code,
      status: e.status,
      createdAt: e.created_at,
    })),
    recentAudits: (auditRes.data || []).map((a) => ({
      id: a.id,
      action: a.action,
      resourceType: a.resource_type,
      createdAt: a.created_at,
    })),
  };

  const blogs: AdminDashboardData["blogs"] = (blogRes.data || []).map((b) => ({
    id: b.id,
    slug: b.slug,
    title: b.title,
    category: b.category,
    excerpt: b.excerpt,
    isPublished: Boolean(b.is_published),
    publishedAt: b.published_at,
  }));

  return (
    <AdminDashboardClient
      data={{
        fullName: ctx.fullName,
        email: ctx.email,
        roleLabel: ROLE_LABELS[ctx.role],
        dbConnected,
        properties,
        locations,
        categories,
        brokers,
        brokerage,
        analytics,
        blogs,
      }}
    />
  );
}
