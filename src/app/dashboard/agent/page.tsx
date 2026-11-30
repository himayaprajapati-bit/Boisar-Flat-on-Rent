import { createClient } from "@/lib/local-db/server";
import { requireRole } from "@/lib/auth/session";
import { WorkflowStatus } from "@/lib/deals/workflow";
import {
  AgentDashboardClient,
  AgentDashboardData,
} from "@/components/dashboard/agent/AgentDashboardClient";

export default async function FieldAgentDashboardPage() {
  const ctx = await requireRole(["field_agent"]);
  const supabase = await createClient();

  const { data: agentProfile } = await supabase
    .from("agent_profiles")
    .select("id")
    .eq("user_id", ctx.userId)
    .maybeSingle();

  const agentId = agentProfile?.id ? String(agentProfile.id) : null;
  const { data: assignments } = agentId
    ? await supabase
        .from("agent_assignments")
        .select("enquiry_id")
        .eq("agent_id", agentId)
        .eq("is_active", true)
    : { data: [] };

  const assignedEnquiryIds = (assignments || []).map((a) => String(a.enquiry_id));

  const [enqRes, apptRes, dealRes, colRes] = await Promise.all([
    assignedEnquiryIds.length > 0
      ? supabase
          .from("enquiries")
          .select(
            "id, enquiry_code, inquirer_name, inquirer_mobile, status, properties(title)"
          )
          .in("id", assignedEnquiryIds)
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    agentId
      ? supabase
          .from("appointments")
          .select(
            "id, scheduled_at, status, visit_feedback, enquiries(enquiry_code), properties(title)"
          )
          .eq("agent_id", agentId)
          .order("scheduled_at", { ascending: true })
      : Promise.resolve({ data: [] }),
    agentId
      ? supabase
          .from("deals")
          .select("id, deal_code, status, properties(title)")
          .eq("agent_id", agentId)
          .is("deleted_at", null)
          .order("updated_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    supabase
      .from("cash_collections")
      .select(
        "id, amount, collection_date, deals(deal_code), receipts(id, receipt_number)"
      )
      .eq("collected_by", ctx.userId)
      .order("created_at", { ascending: false }),
  ]);

  const assignedDealIds = (dealRes.data || []).map((d) => String(d.id));
  const brokRes =
    assignedDealIds.length > 0
      ? await supabase
          .from("brokerage_entries")
          .select(
            "id, party_type, final_payable_amount, amount_received, balance_amount, collection_status, deals(deal_code)"
          )
          .in("deal_id", assignedDealIds)
          .order("created_at", { ascending: false })
      : { data: [] };

  const data: AgentDashboardData = {
    fullName: ctx.fullName,
    email: ctx.email,
    leads: (enqRes.data || []).map((e) => {
      const prop = Array.isArray(e.properties) ? e.properties[0] : e.properties;
      return {
        enquiryId: e.id,
        enquiryCode: e.enquiry_code,
        propertyTitle: (prop as { title?: string } | null)?.title || "Property",
        inquirerName: e.inquirer_name,
        inquirerMobile: e.inquirer_mobile,
        status: e.status,
      };
    }),
    visits: (apptRes.data || []).map((a) => {
      const enq = Array.isArray(a.enquiries) ? a.enquiries[0] : a.enquiries;
      const prop = Array.isArray(a.properties) ? a.properties[0] : a.properties;
      return {
        id: a.id,
        enquiryCode: (enq as { enquiry_code?: string } | null)?.enquiry_code || "",
        propertyTitle: (prop as { title?: string } | null)?.title || "Property",
        scheduledAt: a.scheduled_at,
        status: a.status,
        visitFeedback: a.visit_feedback,
      };
    }),
    deals: (dealRes.data || []).map((d) => {
      const prop = Array.isArray(d.properties) ? d.properties[0] : d.properties;
      return {
        id: d.id,
        dealCode: d.deal_code,
        propertyTitle: (prop as { title?: string } | null)?.title || "Property",
        status: d.status as WorkflowStatus,
      };
    }),
    brokerageEntries: (brokRes.data || []).map((b) => {
      const d = Array.isArray(b.deals) ? b.deals[0] : b.deals;
      return {
        id: b.id,
        dealCode: (d as { deal_code?: string } | null)?.deal_code || "Deal",
        partyType: b.party_type,
        finalPayable: Number(b.final_payable_amount),
        amountReceived: Number(b.amount_received),
        balanceAmount: Number(b.balance_amount),
        collectionStatus: b.collection_status,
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
        receiptId: rcp?.id || null,
        receiptNumber: rcp?.receipt_number || null,
      };
    }),
  };

  return <AgentDashboardClient data={data} />;
}
