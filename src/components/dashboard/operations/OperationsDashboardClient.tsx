"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BarChart3,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  LifeBuoy,
  LogOut,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { WORKFLOW_STATUSES, WorkflowStatus } from "@/lib/deals/workflow";
import { formatDateIN, formatINR } from "@/lib/utils";

type OpsTab = "enquiries" | "visits" | "deals" | "complaints" | "daily_report";

export interface OpsEnquiryRow {
  id: string;
  enquiryCode: string;
  propertyTitle: string;
  propertyCode: string;
  monthlyRent: number;
  inquirerName: string;
  inquirerMobile: string;
  preferredVisitDate: string | null;
  status: string;
  assignedAgentName: string | null;
}

export interface OpsAppointmentRow {
  id: string;
  enquiryCode: string;
  propertyTitle: string;
  scheduledAt: string;
  status: string;
  visitFeedback: string | null;
}

export interface OpsDealRow {
  id: string;
  dealCode: string;
  propertyTitle: string;
  status: WorkflowStatus;
  agreedRent: number | null;
  updatedAt: string;
}

export interface OpsAgentOption {
  id: string;
  name: string;
  employeeCode: string | null;
}

export interface OpsComplaintRow {
  id: string;
  ticketCode: string;
  subject: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  resolutionNotes: string | null;
  createdAt: string;
}

export interface OperationsDashboardData {
  fullName: string;
  email: string;
  roleLabel: string;
  dbConnected: boolean;
  enquiries: OpsEnquiryRow[];
  appointments: OpsAppointmentRow[];
  deals: OpsDealRow[];
  agents: OpsAgentOption[];
  complaints: OpsComplaintRow[];
}

export function OperationsDashboardClient({
  data,
}: {
  data: OperationsDashboardData;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<OpsTab>("enquiries");
  const [selectedAgentByEnq, setSelectedAgentByEnq] = useState<Record<string, string>>(
    {}
  );
  const [visitTimeByEnq, setVisitTimeByEnq] = useState<Record<string, string>>({});
  const [feedbackByAppt, setFeedbackByAppt] = useState<Record<string, string>>({});
  const [dealStatusById, setDealStatusById] = useState<Record<string, WorkflowStatus>>(
    {}
  );
  const [dealNoteById, setDealNoteById] = useState<Record<string, string>>({});
  const [complaintNoteById, setComplaintNoteById] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  async function updateComplaint(
    id: string,
    status: "open" | "in_progress" | "resolved" | "closed"
  ) {
    setNotice(null);
    const res = await fetch("/api/operations/complaints", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        status,
        resolutionNotes: complaintNoteById[id] || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Complaint update failed." });
      return;
    }
    setNotice({ type: "ok", text: `Complaint marked ${status}.` });
    router.refresh();
  }

  async function verifyEnquiry(
    id: string,
    status: "Verified" | "Verification Pending" | "On Hold" | "Cancelled"
  ) {
    setNotice(null);
    const res = await fetch(`/api/operations/enquiries/${id}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Verification update failed." });
      return;
    }
    setNotice({ type: "ok", text: `Enquiry marked ${status}.` });
    router.refresh();
  }

  async function assignAgent(enquiryId: string) {
    setNotice(null);
    const agentId = selectedAgentByEnq[enquiryId];
    if (!agentId) {
      setNotice({ type: "err", text: "Select a Field Agent first." });
      return;
    }
    const res = await fetch(`/api/operations/enquiries/${enquiryId}/assign-agent`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Agent assignment failed." });
      return;
    }
    setNotice({ type: "ok", text: "Field Agent assigned and notified." });
    router.refresh();
  }

  async function scheduleVisit(enquiryId: string) {
    setNotice(null);
    const scheduledAt = visitTimeByEnq[enquiryId];
    if (!scheduledAt) {
      setNotice({ type: "err", text: "Choose a visit date and time." });
      return;
    }
    const res = await fetch("/api/operations/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enquiryId, scheduledAt }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Could not schedule visit." });
      return;
    }
    setNotice({ type: "ok", text: "Site visit scheduled." });
    router.refresh();
  }

  async function createDealFromEnquiry(enq: OpsEnquiryRow) {
    setNotice(null);
    const res = await fetch("/api/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        enquiryId: enq.id,
        agreedMonthlyRent: enq.monthlyRent || 10000,
        agreedSecurityDeposit: (enq.monthlyRent || 10000) * 2,
        agreedMaintenance: 1000,
        agreementDurationMonths: 11,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Could not initiate deal." });
      return;
    }
    setNotice({
      type: "ok",
      text: `Deal ${json.deal.deal_code} initiated in Negotiation stage.`,
    });
    setActiveTab("deals");
    router.refresh();
  }

  async function completeVisit(id: string) {
    setNotice(null);
    const res = await fetch("/api/operations/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        status: "completed",
        visitFeedback: feedbackByAppt[id] || "Site visit completed",
        ownerConfirmed: true,
        tenantConfirmed: true,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Visit update failed." });
      return;
    }
    setNotice({ type: "ok", text: "Visit marked completed with feedback." });
    router.refresh();
  }

  async function updateDealStatus(deal: OpsDealRow) {
    setNotice(null);
    const nextStatus = dealStatusById[deal.id] || deal.status;
    const res = await fetch(`/api/deals/${deal.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
        note: dealNoteById[deal.id] || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Deal transition rejected." });
      return;
    }
    setNotice({ type: "ok", text: `Deal ${deal.dealCode} moved to ${nextStatus}.` });
    router.refresh();
  }

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F7F9FC] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10243E] text-[#D6A84F] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              {data.roleLabel}
            </span>
            <h1 className="text-2xl font-bold text-[#10243E]">
              Operations Desk — Enquiries, Visits &amp; Deals
            </h1>
            <p className="text-xs sm:text-sm text-[#5B6B82]">
              {data.fullName} · {data.email}
            </p>
          </div>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#10243E] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </form>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="card-surface p-4">
            <div className="text-xs text-[#5B6B82]">Enquiries</div>
            <div className="text-2xl font-bold text-[#10243E] mt-1">
              {data.enquiries.length}
            </div>
          </div>
          <div className="card-surface p-4">
            <div className="text-xs text-[#5B6B82]">Scheduled Visits</div>
            <div className="text-2xl font-bold text-[#2563EB] mt-1">
              {data.appointments.length}
            </div>
          </div>
          <div className="card-surface p-4">
            <div className="text-xs text-[#5B6B82]">Active Deals</div>
            <div className="text-2xl font-bold text-[#16A36A] mt-1">
              {data.deals.length}
            </div>
          </div>
        </div>

        {notice && (
          <div
            className={`p-4 rounded-xl border text-xs flex items-center gap-2 ${
              notice.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-red-900"
            }`}
          >
            {notice.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 text-[#16A36A]" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-700" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {[
            { id: "enquiries" as const, label: "Enquiry & Assignment Queue", icon: ClipboardCheck },
            { id: "visits" as const, label: "Site Visits", icon: Calendar },
            { id: "deals" as const, label: "14-Stage Deals", icon: FileText },
            { id: "complaints" as const, label: "Complaints", icon: LifeBuoy },
            { id: "daily_report" as const, label: "Daily Ops Report", icon: BarChart3 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer ${
                  activeTab === t.id
                    ? "bg-[#2563EB] text-white border-[#2563EB]"
                    : "bg-white text-[#10243E] border-[#E6ECF5]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === "enquiries" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              Enquiry Verification &amp; Field Agent Assignment
            </h2>
            {data.enquiries.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No enquiries in queue yet.
              </div>
            ) : (
              <div className="space-y-4">
                {data.enquiries.map((e) => (
                  <div
                    key={e.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-mono font-bold text-[#2563EB]">
                          {e.enquiryCode} · {e.propertyCode}
                        </div>
                        <div className="text-sm font-bold text-[#10243E]">
                          {e.propertyTitle}
                        </div>
                        <div className="text-xs text-[#5B6B82]">
                          Inquirer: {e.inquirerName} ({e.inquirerMobile}) · Visit pref:{" "}
                          {e.preferredVisitDate || "Flexible"}
                          {e.assignedAgentName
                            ? ` · Agent: ${e.assignedAgentName}`
                            : ""}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-white border border-[#DCE5F2] text-xs font-semibold">
                        {e.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => verifyEnquiry(e.id, "Verified")}
                        className="px-3 py-1.5 rounded-lg bg-[#16A36A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Mark Verified
                      </button>
                      <button
                        type="button"
                        onClick={() => verifyEnquiry(e.id, "On Hold")}
                        className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Hold
                      </button>

                      <select
                        value={selectedAgentByEnq[e.id] || ""}
                        onChange={(ev) =>
                          setSelectedAgentByEnq((p) => ({
                            ...p,
                            [e.id]: ev.target.value,
                          }))
                        }
                        className="h-8 px-2.5 rounded-lg border border-[#DCE5F2] bg-white text-xs outline-none"
                      >
                        <option value="">Select Field Agent</option>
                        {data.agents.map((ag) => (
                          <option key={ag.id} value={ag.id}>
                            {ag.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => assignAgent(e.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#10243E] text-white text-xs font-semibold cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Assign
                      </button>

                      <input
                        type="datetime-local"
                        value={visitTimeByEnq[e.id] || ""}
                        onChange={(ev) =>
                          setVisitTimeByEnq((p) => ({
                            ...p,
                            [e.id]: ev.target.value,
                          }))
                        }
                        className="h-8 px-2 rounded-lg border border-[#DCE5F2] bg-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => scheduleVisit(e.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                      >
                        Schedule Visit
                      </button>

                      <button
                        type="button"
                        onClick={() => createDealFromEnquiry(e)}
                        className="px-3 py-1.5 rounded-lg border border-[#2563EB] text-[#2563EB] bg-white text-xs font-semibold cursor-pointer"
                      >
                        Create Deal
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "visits" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              Site Visit Schedule &amp; Feedback
            </h2>
            {data.appointments.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No scheduled site visits yet.
              </div>
            ) : (
              <div className="space-y-3">
                {data.appointments.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono text-[#2563EB]">
                          {a.enquiryCode}
                        </span>
                        <div className="text-sm font-bold text-[#10243E]">
                          {a.propertyTitle}
                        </div>
                        <div className="text-xs text-[#5B6B82]">
                          Scheduled: {new Date(a.scheduledAt).toLocaleString("en-IN")}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-white border border-[#DCE5F2] text-xs font-semibold capitalize">
                        {a.status}
                      </span>
                    </div>

                    {a.status !== "completed" && (
                      <div className="flex flex-wrap gap-2">
                        <input
                          value={feedbackByAppt[a.id] ?? a.visitFeedback ?? ""}
                          onChange={(ev) =>
                            setFeedbackByAppt((p) => ({
                              ...p,
                              [a.id]: ev.target.value,
                            }))
                          }
                          placeholder="Visit feedback notes..."
                          className="flex-1 h-9 px-3 rounded-lg border border-[#DCE5F2] bg-white text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => completeVisit(a.id)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#16A36A] text-white text-xs font-semibold cursor-pointer"
                        >
                          Mark Visit Completed
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "deals" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              14-Stage Deal Coordination
            </h2>
            {data.deals.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No deals initiated yet. Promote a verified enquiry to start a deal.
              </div>
            ) : (
              <div className="space-y-3">
                {data.deals.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono font-bold text-[#2563EB]">
                          {d.dealCode}
                        </span>
                        <div className="text-sm font-bold text-[#10243E]">
                          {d.propertyTitle}
                        </div>
                        <div className="text-xs text-[#5B6B82]">
                          {d.agreedRent
                            ? `Agreed Rent: ${formatINR(d.agreedRent)}/mo · `
                            : ""}
                          Updated: {formatDateIN(d.updatedAt)}
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#16A36A] text-xs font-semibold">
                        {d.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <select
                        value={dealStatusById[d.id] || d.status}
                        onChange={(ev) =>
                          setDealStatusById((p) => ({
                            ...p,
                            [d.id]: ev.target.value as WorkflowStatus,
                          }))
                        }
                        className="h-9 px-3 rounded-lg border border-[#DCE5F2] bg-white text-xs outline-none"
                      >
                        {WORKFLOW_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <input
                        value={dealNoteById[d.id] || ""}
                        onChange={(ev) =>
                          setDealNoteById((p) => ({
                            ...p,
                            [d.id]: ev.target.value,
                          }))
                        }
                        placeholder="Transition note for audit log..."
                        className="flex-1 h-9 px-3 rounded-lg border border-[#DCE5F2] bg-white text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => updateDealStatus(d)}
                        className="px-4 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                      >
                        Update Stage
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "complaints" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              Complaints &amp; Support Escalations ({data.complaints.length})
            </h2>
            {data.complaints.length === 0 ? (
              <div className="p-8 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
                No complaints or support tickets recorded.
              </div>
            ) : (
              <div className="space-y-3">
                {data.complaints.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono font-bold text-[#2563EB]">
                          {c.ticketCode} · {formatDateIN(c.createdAt)}
                        </span>
                        <div className="text-sm font-bold text-[#10243E]">
                          {c.subject}
                        </div>
                        <p className="text-xs text-[#5B6B82] mt-0.5">{c.description}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-white border border-[#DCE5F2] text-xs font-semibold capitalize">
                        {c.status.replace("_", " ")}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <input
                        value={complaintNoteById[c.id] ?? c.resolutionNotes ?? ""}
                        onChange={(e) =>
                          setComplaintNoteById((p) => ({
                            ...p,
                            [c.id]: e.target.value,
                          }))
                        }
                        placeholder="Resolution notes..."
                        className="flex-1 h-9 px-3 rounded-lg border border-[#DCE5F2] bg-white text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => updateComplaint(c.id, "in_progress")}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        In Progress
                      </button>
                      <button
                        type="button"
                        onClick={() => updateComplaint(c.id, "resolved")}
                        className="px-3 py-1.5 rounded-lg bg-[#16A36A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateComplaint(c.id, "closed")}
                        className="px-3 py-1.5 rounded-lg bg-[#10243E] text-white text-xs font-semibold cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "daily_report" && (
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#10243E]">
              Daily Operations Summary
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-xs text-[#5B6B82]">New / Pending Enquiries</div>
                <div className="text-xl font-bold text-[#10243E] mt-1">
                  {
                    data.enquiries.filter(
                      (e) => e.status === "New" || e.status === "Verification Pending"
                    ).length
                  }
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-xs text-[#5B6B82]">Completed Visits</div>
                <div className="text-xl font-bold text-[#16A36A] mt-1">
                  {data.appointments.filter((a) => a.status === "completed").length}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-xs text-[#5B6B82]">Deals in Negotiation</div>
                <div className="text-xl font-bold text-[#2563EB] mt-1">
                  {data.deals.filter((d) => d.status === "Negotiation").length}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5]">
                <div className="text-xs text-[#5B6B82]">Open Complaints</div>
                <div className="text-xl font-bold text-amber-700 mt-1">
                  {
                    data.complaints.filter(
                      (c) => c.status === "open" || c.status === "in_progress"
                    ).length
                  }
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
