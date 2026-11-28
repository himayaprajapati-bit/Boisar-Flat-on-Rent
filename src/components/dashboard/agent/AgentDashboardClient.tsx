"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  LogOut,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { FIELD_AGENT_ALLOWED_STATUSES, WorkflowStatus } from "@/lib/deals/workflow";
import { formatDateIN, formatINR } from "@/lib/utils";

export interface AgentLeadRow {
  enquiryId: string;
  enquiryCode: string;
  propertyTitle: string;
  inquirerName: string;
  inquirerMobile: string;
  status: string;
}

export interface AgentVisitRow {
  id: string;
  enquiryCode: string;
  propertyTitle: string;
  scheduledAt: string;
  status: string;
  visitFeedback: string | null;
}

export interface AgentDealRow {
  id: string;
  dealCode: string;
  propertyTitle: string;
  status: WorkflowStatus;
}

export interface AgentDashboardData {
  fullName: string;
  email: string;
  leads: AgentLeadRow[];
  visits: AgentVisitRow[];
  deals: AgentDealRow[];
  brokerageEntries: {
    id: string;
    dealCode: string;
    partyType: string;
    finalPayable: number;
    amountReceived: number;
    balanceAmount: number;
    collectionStatus: string;
  }[];
  collections: {
    id: string;
    dealCode: string;
    amount: number;
    collectionDate: string;
    receiptId: string | null;
    receiptNumber: string | null;
  }[];
}

export function AgentDashboardClient({ data }: { data: AgentDashboardData }) {
  const router = useRouter();
  const [visitDateByEnq, setVisitDateByEnq] = useState<Record<string, string>>({});
  const [feedbackByAppt, setFeedbackByAppt] = useState<Record<string, string>>({});
  const [statusByDeal, setStatusByDeal] = useState<Record<string, WorkflowStatus>>({});
  const [cashByEntry, setCashByEntry] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  async function collectCash(entryId: string) {
    setNotice(null);
    const amount = Number(cashByEntry[entryId] || 0);
    if (!(amount > 0)) {
      setNotice({ type: "err", text: "Enter a valid cash amount > ₹0." });
      return;
    }
    const res = await fetch("/api/brokerage/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brokerageEntryId: entryId,
        amount,
        collectionMethod: "Cash",
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Cash collection failed." });
      return;
    }
    setNotice({
      type: "ok",
      text: `Cash collected! Receipt ${json.receipt.receipt_number} generated.`,
    });
    router.refresh();
  }

  async function scheduleVisit(enquiryId: string) {
    setNotice(null);
    const scheduledAt = visitDateByEnq[enquiryId];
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

  async function completeVisit(id: string) {
    setNotice(null);
    const res = await fetch("/api/operations/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        status: "completed",
        visitFeedback: feedbackByAppt[id] || "Completed by Field Agent",
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Update failed." });
      return;
    }
    setNotice({ type: "ok", text: "Visit feedback saved and marked completed." });
    router.refresh();
  }

  async function updateDealStage(deal: AgentDealRow) {
    setNotice(null);
    const status = statusByDeal[deal.id] || "Contacted";
    const res = await fetch(`/api/deals/${deal.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Could not update deal stage." });
      return;
    }
    setNotice({ type: "ok", text: `Deal ${deal.dealCode} updated to ${status}.` });
    router.refresh();
  }

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F7F9FC] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10243E] text-[#D6A84F] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Field Agent Workspace
            </span>
            <h1 className="text-2xl font-bold text-[#10243E]">
              Assigned Leads, Site Visits &amp; Field Updates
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

        {/* Assigned Leads */}
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#2563EB]" />
            My Assigned Leads ({data.leads.length})
          </h2>
          {data.leads.length === 0 ? (
            <div className="p-6 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
              No leads currently assigned to you.
            </div>
          ) : (
            <div className="space-y-3">
              {data.leads.map((l) => (
                <div
                  key={l.enquiryId}
                  className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-mono font-bold text-[#2563EB]">
                      {l.enquiryCode} · {l.status}
                    </div>
                    <div className="text-sm font-bold text-[#10243E]">
                      {l.propertyTitle}
                    </div>
                    <div className="text-xs text-[#5B6B82]">
                      Authorized Contact: {l.inquirerName} ({l.inquirerMobile})
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="datetime-local"
                      value={visitDateByEnq[l.enquiryId] || ""}
                      onChange={(e) =>
                        setVisitDateByEnq((p) => ({
                          ...p,
                          [l.enquiryId]: e.target.value,
                        }))
                      }
                      className="h-9 px-2 rounded-lg border border-[#DCE5F2] bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => scheduleVisit(l.enquiryId)}
                      className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                    >
                      Schedule Visit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Visit Calendar & Feedback */}
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#2563EB]" />
            Visit Calendar &amp; Feedback ({data.visits.length})
          </h2>
          {data.visits.length === 0 ? (
            <div className="p-6 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
              No visits scheduled yet.
            </div>
          ) : (
            <div className="space-y-3">
              {data.visits.map((v) => (
                <div
                  key={v.id}
                  className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-mono text-[#2563EB]">
                        {v.enquiryCode}
                      </span>
                      <div className="text-sm font-bold text-[#10243E]">
                        {v.propertyTitle}
                      </div>
                      <div className="text-xs text-[#5B6B82]">
                        {new Date(v.scheduledAt).toLocaleString("en-IN")}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-[#DCE5F2] text-xs font-semibold capitalize">
                      {v.status}
                    </span>
                  </div>
                  {v.status !== "completed" && (
                    <div className="flex flex-wrap gap-2">
                      <input
                        value={feedbackByAppt[v.id] ?? v.visitFeedback ?? ""}
                        onChange={(e) =>
                          setFeedbackByAppt((p) => ({
                            ...p,
                            [v.id]: e.target.value,
                          }))
                        }
                        placeholder="Record visit feedback..."
                        className="flex-1 h-9 px-3 rounded-lg border border-[#DCE5F2] bg-white text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => completeVisit(v.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#16A36A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Complete Visit
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Assigned Deals */}
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#10243E]">
            Assigned Deal Progress ({data.deals.length})
          </h2>
          {data.deals.length === 0 ? (
            <div className="p-6 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
              No active deals assigned yet.
            </div>
          ) : (
            <div className="space-y-3">
              {data.deals.map((d) => (
                <div
                  key={d.id}
                  className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-mono text-[#2563EB]">
                      {d.dealCode} · Current: {d.status}
                    </div>
                    <div className="text-sm font-bold text-[#10243E]">
                      {d.propertyTitle}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={statusByDeal[d.id] || "Contacted"}
                      onChange={(e) =>
                        setStatusByDeal((p) => ({
                          ...p,
                          [d.id]: e.target.value as WorkflowStatus,
                        }))
                      }
                      className="h-9 px-3 rounded-lg border border-[#DCE5F2] bg-white text-xs outline-none"
                    >
                      {FIELD_AGENT_ALLOWED_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => updateDealStage(d)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                    >
                      Update
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Authorized Cash Collection & Daily Summary */}
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
            <IndianRupee className="w-5 h-5 text-[#16A36A]" />
            Authorized Cash Collection &amp; Daily Summary
          </h2>
          {data.brokerageEntries.length === 0 ? (
            <div className="p-6 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
              No pending brokerage collections assigned to your deals.
            </div>
          ) : (
            <div className="space-y-3">
              {data.brokerageEntries.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-mono text-[#2563EB]">
                      {b.dealCode} · {b.partyType.toUpperCase()} · {b.collectionStatus}
                    </div>
                    <div className="text-sm font-bold text-[#10243E]">
                      Payable: {formatINR(b.finalPayable)} · Balance:{" "}
                      {formatINR(b.balanceAmount)}
                    </div>
                  </div>
                  {b.balanceAmount > 0 && (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={b.balanceAmount}
                        value={cashByEntry[b.id] || ""}
                        onChange={(e) =>
                          setCashByEntry((p) => ({ ...p, [b.id]: e.target.value }))
                        }
                        placeholder="Cash ₹"
                        className="h-9 w-28 px-2.5 rounded-lg border border-[#DCE5F2] bg-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => collectCash(b.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#16A36A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Record Cash
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {data.collections.length > 0 && (
            <div className="pt-3 border-t border-[#EDF2F7] space-y-2">
              <div className="text-xs font-bold text-[#10243E]">
                My Recorded Cash Receipts ({data.collections.length})
              </div>
              {data.collections.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between text-xs bg-[#F7F9FC] px-3 py-2 rounded-lg"
                >
                  <span>
                    <strong className="font-mono">{c.receiptNumber}</strong> ·{" "}
                    {c.dealCode} · {formatDateIN(c.collectionDate)} ·{" "}
                    <strong>{formatINR(c.amount)}</strong>
                  </span>
                  {c.receiptId && (
                    <Link
                      href={`/dashboard/receipts/${c.receiptId}`}
                      className="inline-flex items-center gap-1 text-[#2563EB] font-semibold hover:underline"
                    >
                      <Printer className="w-3 h-3" />
                      Print
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
