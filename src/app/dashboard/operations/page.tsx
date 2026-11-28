import { createClient } from "@/lib/local-db/server";
import { requireRole } from "@/lib/auth/session";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { WorkflowStatus } from "@/lib/deals/workflow";
import {
  OperationsDashboardClient,
  OperationsDashboardData,
} from "@/components/dashboard/operations/OperationsDashboardClient";

export default async function OperationsDashboardPage() {
  const ctx = await requireRole(["operations_admin", "admin"]);
  const supabase = await createClient();

  let dbConnected = true;
  let enquiries: OperationsDashboardData["enquiries"] = [];
  let appointments: OperationsDashboardData["appointments"] = [];
  let deals: OperationsDashboardData["deals"] = [];
  let agents: OperationsDashboardData["agents"] = [];
  let complaints: OperationsDashboardData["complaints"] = [];

  const [enqRes, apptRes, dealRes, agentRes, compRes] = await Promise.all([
    supabase
      .from("enquiries")
      .select(
        "id, enquiry_code, inquirer_name, inquirer_mobile, preferred_visit_date, status, properties(title, property_code, monthly_rent), agent_assignments(is_active, agent_profiles(profiles!agent_profiles_user_id_fkey(full_name)))"
      )
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("appointments")
      .select(
        "id, scheduled_at, status, visit_feedback, enquiries(enquiry_code), properties(title)"
      )
      .order("scheduled_at", { ascending: true }),
    supabase
      .from("deals")
      .select(
        "id, deal_code, status, updated_at, properties(title), deal_terms(agreed_monthly_rent)"
      )
      .is("deleted_at", null)
      .order("updated_at", { ascending: false }),
    supabase
      .from("agent_profiles")
      .select("id, employee_code, profiles!agent_profiles_user_id_fkey(full_name)")
      .is("deleted_at", null),
    supabase
      .from("complaints")
      .select("id, ticket_code, subject, description, status, resolution_notes, created_at")
      .order("created_at", { ascending: false }),
  ]);

  if (enqRes.error && apptRes.error) {
    dbConnected = false;
  }

  if (enqRes.data) {
    enquiries = enqRes.data.map((e) => {
      const prop = Array.isArray(e.properties) ? e.properties[0] : e.properties;
      const p = prop as {
        title?: string;
        property_code?: string;
        monthly_rent?: number;
      } | null;
      const assigns = Array.isArray(e.agent_assignments) ? e.agent_assignments : [];
      const activeAssign = assigns.find((a) => (a as { is_active?: boolean }).is_active);
      const agProf = activeAssign
        ? Array.isArray((activeAssign as { agent_profiles?: unknown }).agent_profiles)
          ? ((activeAssign as { agent_profiles?: unknown[] }).agent_profiles?.[0])
          : (activeAssign as { agent_profiles?: unknown }).agent_profiles
        : null;
      const prof = agProf
        ? Array.isArray((agProf as { profiles?: unknown }).profiles)
          ? (agProf as { profiles?: unknown[] }).profiles?.[0]
          : (agProf as { profiles?: unknown }).profiles
        : null;

      return {
        id: e.id,
        enquiryCode: e.enquiry_code,
        propertyTitle: p?.title || "Property",
        propertyCode: p?.property_code || "",
        monthlyRent: Number(p?.monthly_rent || 0),
        inquirerName: e.inquirer_name,
        inquirerMobile: e.inquirer_mobile,
        preferredVisitDate: e.preferred_visit_date,
        status: e.status,
        assignedAgentName: (prof as { full_name?: string } | null)?.full_name || null,
      };
    });
  }

  if (apptRes.data) {
    appointments = apptRes.data.map((a) => {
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
        status: d.status as WorkflowStatus,
        agreedRent: (terms as { agreed_monthly_rent?: number } | null)?.agreed_monthly_rent
          ? Number((terms as { agreed_monthly_rent?: number }).agreed_monthly_rent)
          : null,
        updatedAt: d.updated_at,
      };
    });
  }

  if (agentRes.data) {
    agents = agentRes.data.map((ag) => {
      const prof = Array.isArray(ag.profiles) ? ag.profiles[0] : ag.profiles;
      return {
        id: ag.id,
        name: (prof as { full_name?: string } | null)?.full_name || "Field Agent",
        employeeCode: ag.employee_code,
      };
    });
  }

  if (compRes.data) {
    complaints = compRes.data.map((c) => ({
      id: c.id,
      ticketCode: c.ticket_code,
      subject: c.subject,
      description: c.description,
      status: c.status,
      resolutionNotes: c.resolution_notes,
      createdAt: c.created_at,
    }));
  }

  return (
    <OperationsDashboardClient
      data={{
        fullName: ctx.fullName,
        email: ctx.email,
        roleLabel: ROLE_LABELS[ctx.role],
        dbConnected,
        enquiries,
        appointments,
        deals,
        agents,
        complaints,
      }}
    />
  );
}
