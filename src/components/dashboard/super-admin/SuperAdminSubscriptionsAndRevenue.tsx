"use client";

import { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Receipt,
  Save,
  Sparkles,
} from "lucide-react";
import {
  SubscriptionPlanItem,
  UserSubscriptionItem,
} from "@/lib/crm/enterprise-types";
import { formatDateIN, formatINR } from "@/lib/utils";

export function SuperAdminSubscriptionsAndRevenue({
  mode,
  initialPlans,
  initialSubscriptions,
  payments,
  brokerageStats,
  brokerUsers,
  onNotice,
}: {
  mode: "subscriptions" | "revenue";
  initialPlans: SubscriptionPlanItem[];
  initialSubscriptions: UserSubscriptionItem[];
  payments: {
    id: string;
    invoiceNumber: string;
    userName: string;
    planName: string;
    amountInr: number;
    gstAmountInr: number;
    discountInr: number;
    paymentMode: string;
    paidAt: string;
  }[];
  brokerageStats: {
    totalExpected: number;
    totalCollected: number;
    totalPending: number;
    totalWaived: number;
    entriesCount: number;
  };
  brokerUsers: { id: string; fullName: string; email: string }[];
  onNotice: (n: { type: "ok" | "err"; text: string }) => void;
}) {
  const [plans, setPlans] = useState<SubscriptionPlanItem[]>(initialPlans);
  const [subscriptions, setSubscriptions] =
    useState<UserSubscriptionItem[]>(initialSubscriptions);
  const [paymentRows, setPaymentRows] = useState(payments);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<number>(999);
  const [editGst, setEditGst] = useState<number>(18);
  const [editListings, setEditListings] = useState<number>(15);
  const [editAds, setEditAds] = useState<number>(1);

  // Assign subscription state
  const [selectedBrokerId, setSelectedBrokerId] = useState(
    brokerUsers[0]?.id || ""
  );
  const [selectedPlanId, setSelectedPlanId] = useState(plans[0]?.id || "");
  const [assignStatus, setAssignStatus] = useState<
    "active" | "trial" | "complimentary"
  >("active");
  const [paymentMode, setPaymentMode] = useState<
    "offline_manual" | "online" | "complimentary"
  >("offline_manual");
  const [discountInr, setDiscountInr] = useState<number>(0);

  function mapServerPlans(raw: Record<string, unknown>[]): SubscriptionPlanItem[] {
    return raw.map((p) => ({
      id: String(p.id),
      code: String(p.code),
      name: String(p.name),
      billingLabel: String(p.billing_label),
      durationMonths: Number(p.duration_months),
      priceInr: Number(p.price_inr),
      gstPercentage: Number(p.gst_percentage),
      maxActiveListings: Number(p.max_active_listings),
      maxMonthlyAds: Number(p.max_monthly_ads),
      maxTeamMembers: Number(p.max_team_members),
      featuredEligible: Boolean(p.featured_eligible),
      isActive: p.is_active !== false,
      isRecommended: Boolean(p.is_recommended),
      benefits: Array.isArray(p.benefits) ? p.benefits.map(String) : [],
    }));
  }

  function mapServerSubs(raw: Record<string, unknown>[]): UserSubscriptionItem[] {
    return raw.map((s) => ({
      id: String(s.id),
      userId: String(s.user_id),
      userName: String(s.user_name),
      userEmail: String(s.user_email),
      planId: String(s.plan_id),
      planName: String(s.plan_name),
      status: s.status as UserSubscriptionItem["status"],
      startDate: String(s.start_date),
      endDate: String(s.end_date),
      amountPaidInr: Number(s.amount_paid_inr),
      gstAmountInr: Number(s.gst_amount_inr),
      discountAppliedInr: Number(s.discount_applied_inr),
      paymentMode: s.payment_mode as UserSubscriptionItem["paymentMode"],
      invoiceNumber: String(s.invoice_number),
    }));
  }

  function openEditPlan(plan: SubscriptionPlanItem) {
    setEditingPlanId(plan.id);
    setEditPrice(plan.priceInr);
    setEditGst(plan.gstPercentage);
    setEditListings(plan.maxActiveListings);
    setEditAds(plan.maxMonthlyAds);
  }

  async function savePlanChanges(planId: string) {
    const res = await fetch("/api/super-admin/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_plan",
        planId,
        priceInr: Number(editPrice),
        gstPercentage: Number(editGst),
        maxActiveListings: Number(editListings),
        maxMonthlyAds: Number(editAds),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotice({ type: "err", text: json.error || "Could not update plan." });
      return;
    }
    setPlans(mapServerPlans(json.plans));
    setEditingPlanId(null);
    onNotice({ type: "ok", text: "Subscription pricing & limits updated." });
  }

  async function togglePlanActive(plan: SubscriptionPlanItem) {
    const res = await fetch("/api/super-admin/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_plan",
        planId: plan.id,
        isActive: !plan.isActive,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setPlans(mapServerPlans(json.plans));
      onNotice({
        type: "ok",
        text: `${plan.name} ${!plan.isActive ? "enabled" : "disabled"}.`,
      });
    }
  }

  async function handleAssignSubscription(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBrokerId || !selectedPlanId) {
      onNotice({ type: "err", text: "Select an Agent/Broker and a Plan." });
      return;
    }
    const res = await fetch("/api/super-admin/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "assign_subscription",
        userId: selectedBrokerId,
        planId: selectedPlanId,
        status: assignStatus,
        paymentMode,
        discountInr: Number(discountInr || 0),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotice({ type: "err", text: json.error || "Assignment failed." });
      return;
    }
    setSubscriptions(mapServerSubs(json.subscriptions));
    setPaymentRows(
      (json.payments || []).map((p: Record<string, unknown>) => ({
        id: String(p.id),
        invoiceNumber: String(p.invoice_number),
        userName: String(p.user_name),
        planName: String(p.plan_name),
        amountInr: Number(p.amount_inr),
        gstAmountInr: Number(p.gst_amount_inr),
        discountInr: Number(p.discount_inr),
        paymentMode: String(p.payment_mode),
        paidAt: String(p.paid_at),
      }))
    );
    onNotice({
      type: "ok",
      text: "Subscription & official invoice activated for Agent/Broker.",
    });
  }

  async function handleManageSub(
    subId: string,
    operation: "extend_30d" | "suspend" | "activate" | "expire"
  ) {
    const res = await fetch("/api/super-admin/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "manage_subscription",
        subscriptionId: subId,
        operation,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setSubscriptions(mapServerSubs(json.subscriptions));
      onNotice({ type: "ok", text: `Updated subscription (${operation}).` });
    }
  }

  const totalSubRevenue = paymentRows.reduce((s, p) => s + p.amountInr, 0);
  const totalGstCollected = paymentRows.reduce((s, p) => s + p.gstAmountInr, 0);

  if (mode === "revenue") {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">
              Subscription Revenue (incl. GST)
            </div>
            <div className="text-2xl font-extrabold text-[#101B33] mt-1">
              {formatINR(totalSubRevenue)}
            </div>
            <div className="text-[11px] text-[#10B981] font-semibold mt-1">
              GST Collected: {formatINR(totalGstCollected)}
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">
              Brokerage Collected (Cash/Online)
            </div>
            <div className="text-2xl font-extrabold text-[#10B981] mt-1">
              {formatINR(brokerageStats.totalCollected)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Across {brokerageStats.entriesCount} ledger entries
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-amber-200 p-5 shadow-sm">
            <div className="text-xs font-semibold text-[#F59E0B]">
              Pending Brokerage Receivable
            </div>
            <div className="text-2xl font-extrabold text-[#101B33] mt-1">
              {formatINR(brokerageStats.totalPending)}
            </div>
          </div>
          <div className="rounded-2xl bg-[#101B33] text-white p-5 shadow-sm">
            <div className="text-xs font-semibold text-[#FBBF24]">
              Promotional Waivers / Discounts
            </div>
            <div className="text-2xl font-extrabold mt-1">
              {formatINR(brokerageStats.totalWaived)}
            </div>
            <div className="text-[10px] text-slate-300 mt-1">
              Private commission data hidden publicly
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="text-base font-bold text-[#101B33] flex items-center gap-2">
            <Receipt className="w-5 h-5 text-[#4169E1]" />
            Subscription Payment Invoices &amp; Transaction History ({paymentRows.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2 pr-3">Invoice</th>
                  <th className="py-2 pr-3">Partner / Broker</th>
                  <th className="py-2 pr-3">Plan</th>
                  <th className="py-2 pr-3">Mode</th>
                  <th className="py-2 pr-3">GST</th>
                  <th className="py-2 pr-3">Discount</th>
                  <th className="py-2 pr-3">Net Paid</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paymentRows.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-3 font-mono font-bold text-[#4169E1]">
                      {p.invoiceNumber}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-[#101B33]">
                      {p.userName}
                    </td>
                    <td className="py-3 pr-3">{p.planName}</td>
                    <td className="py-3 pr-3 uppercase text-[10px] font-semibold">
                      {p.paymentMode.replace("_", " ")}
                    </td>
                    <td className="py-3 pr-3">{formatINR(p.gstAmountInr)}</td>
                    <td className="py-3 pr-3">{formatINR(p.discountInr)}</td>
                    <td className="py-3 pr-3 font-bold text-[#10B981]">
                      {formatINR(p.amountInr)}
                    </td>
                    <td className="py-3 text-slate-500">{formatDateIN(p.paidAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Editable Agent/Broker Subscription Plans */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#101B33] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#4169E1]" />
              Agent / Broker Subscription Plans (Fully Super Admin Configurable)
            </h2>
            <p className="text-xs text-slate-500">
              Only Agents &amp; Brokers require paid subscriptions. Edit pricing, GST %,
              listing quotas, and advertisement limits live.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
                plan.isRecommended
                  ? "border-[#4169E1] bg-blue-50/30 shadow-sm"
                  : "border-slate-200 bg-slate-50/40"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#101B33] text-[#FBBF24] text-[10px] font-bold uppercase">
                    {plan.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => togglePlanActive(plan)}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                      plan.isActive
                        ? "bg-emerald-100 text-[#10B981]"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {plan.isActive ? "Active" : "Disabled"}
                  </button>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#101B33]">{plan.name}</h3>
                  <div className="text-2xl font-extrabold text-[#4169E1] mt-1">
                    {formatINR(plan.priceInr)}{" "}
                    <span className="text-xs font-medium text-slate-500">
                      / {plan.durationMonths} mo (+{plan.gstPercentage}% GST)
                    </span>
                  </div>
                </div>

                {editingPlanId === plan.id ? (
                  <div className="p-3 rounded-xl bg-white border border-blue-200 space-y-2 text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-semibold">Price (INR)</label>
                        <input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(Number(e.target.value))}
                          className="w-full h-8 px-2 rounded border border-slate-200"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold">GST %</label>
                        <input
                          type="number"
                          value={editGst}
                          onChange={(e) => setEditGst(Number(e.target.value))}
                          className="w-full h-8 px-2 rounded border border-slate-200"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold">Max Listings</label>
                        <input
                          type="number"
                          value={editListings}
                          onChange={(e) => setEditListings(Number(e.target.value))}
                          className="w-full h-8 px-2 rounded border border-slate-200"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold">Max Monthly Ads</label>
                        <input
                          type="number"
                          value={editAds}
                          onChange={(e) => setEditAds(Number(e.target.value))}
                          className="w-full h-8 px-2 rounded border border-slate-200"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => savePlanChanges(plan.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#4169E1] text-white text-[11px] font-semibold cursor-pointer"
                      >
                        <Save className="w-3 h-3" />
                        Save Plan
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPlanId(null)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    <li className="font-semibold text-[#101B33]">
                      • Up to {plan.maxActiveListings} listings · {plan.maxMonthlyAds}{" "}
                      ads/month · {plan.maxTeamMembers} team seats
                    </li>
                    {plan.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {editingPlanId !== plan.id && (
                <button
                  type="button"
                  onClick={() => openEditPlan(plan)}
                  className="w-full py-2 rounded-xl border border-slate-300 bg-white hover:border-[#4169E1] text-xs font-semibold text-[#101B33] cursor-pointer"
                >
                  Modify Price, GST &amp; Limits
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Assign Subscription / Free Trial / Complimentary / Offline Payment */}
      <form
        onSubmit={handleAssignSubscription}
        className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm"
      >
        <h3 className="text-base font-bold text-[#101B33] flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-[#10B981]" />
          Activate / Grant Broker Subscription or Verify Offline Payment
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Agent / Broker Account</label>
            <select
              value={selectedBrokerId}
              onChange={(e) => setSelectedBrokerId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              {brokerUsers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.fullName} ({b.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Subscription Plan</label>
            <select
              value={selectedPlanId}
              onChange={(e) => setSelectedPlanId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatINR(p.priceInr)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Entitlement Type</label>
            <select
              value={assignStatus}
              onChange={(e) =>
                setAssignStatus(
                  e.target.value as "active" | "trial" | "complimentary"
                )
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              <option value="active">Paid Active</option>
              <option value="trial">Free Trial Period</option>
              <option value="complimentary">Complimentary Grant</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Payment Mode</label>
            <select
              value={paymentMode}
              onChange={(e) =>
                setPaymentMode(
                  e.target.value as "offline_manual" | "online" | "complimentary"
                )
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              <option value="offline_manual">Offline / Cash Verified</option>
              <option value="online">Online Gateway</option>
              <option value="complimentary">Complimentary</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Promo Discount (INR)</label>
            <input
              type="number"
              min={0}
              value={discountInr}
              onChange={(e) => setDiscountInr(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
        >
          <IndianRupee className="w-4 h-4" />
          <span>Activate Plan &amp; Issue GST Invoice</span>
        </button>
      </form>

      {/* Active & Historical Subscriptions */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
        <h3 className="text-base font-bold text-[#101B33]">
          Subscribed Agents &amp; Renewal Controls ({subscriptions.length})
        </h3>
        <div className="space-y-2.5">
          {subscriptions.map((sub) => (
            <div
              key={sub.id}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#101B33]">{sub.userName}</span>
                  <span className="text-slate-500">({sub.userEmail})</span>
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#4169E1] font-bold">
                    {sub.planName}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                      sub.status === "active"
                        ? "bg-emerald-100 text-[#10B981]"
                        : sub.status === "suspended"
                        ? "bg-red-100 text-[#EF4444]"
                        : "bg-amber-100 text-[#F59E0B]"
                    }`}
                  >
                    {sub.status}
                  </span>
                </div>
                <div className="text-slate-500 mt-1">
                  Invoice: <b>{sub.invoiceNumber}</b> · Expires:{" "}
                  <b>{formatDateIN(sub.endDate)}</b> · Paid:{" "}
                  <b>{formatINR(sub.amountPaidInr)}</b>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleManageSub(sub.id, "extend_30d")}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-[#4169E1] cursor-pointer"
                >
                  +30 Days
                </button>
                {sub.status === "suspended" ? (
                  <button
                    type="button"
                    onClick={() => handleManageSub(sub.id, "activate")}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 font-semibold text-[#10B981] cursor-pointer"
                  >
                    Reactivate
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleManageSub(sub.id, "suspend")}
                    className="px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 font-semibold text-[#EF4444] cursor-pointer"
                  >
                    Suspend
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
