"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  IndianRupee,
  Printer,
  Sparkles,
} from "lucide-react";
import { BrokerageType } from "@/lib/brokerage/calculator";
import { formatDateIN, formatINR } from "@/lib/utils";

export interface AdminBrokerageData {
  rules: {
    id: string;
    ruleName: string;
    applicableParty: string;
    brokerageType: string;
    isDefault: boolean;
    isActive: boolean;
  }[];
  offers: {
    id: string;
    offerName: string;
    applicableParty: string;
    discountPercentage: number | null;
    fixedAmount: number | null;
    isActive: boolean;
  }[];
  deals: {
    id: string;
    dealCode: string;
    propertyTitle: string;
    monthlyRent: number;
  }[];
  entries: {
    id: string;
    dealCode: string;
    partyType: "owner" | "tenant";
    brokerageType: string;
    originalAmount: number;
    discountAmount: number;
    waiverAmount: number;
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
    reconciled: boolean;
    receiptId: string | null;
    receiptNumber: string | null;
  }[];
}

const BROKERAGE_TYPES: { value: BrokerageType; label: string }[] = [
  { value: "standard_one_month", label: "Standard (1 Month Rent)" },
  { value: "discount_10", label: "10% Discount" },
  { value: "discount_50", label: "50% Discount" },
  { value: "free_offer", label: "Free Offer (100% Waived)" },
  { value: "waiver_100", label: "100% Waiver" },
  { value: "custom_percentage", label: "Custom Percentage" },
  { value: "custom_fixed", label: "Custom Fixed Amount (₹)" },
];

export function AdminBrokerageWorkspace({
  data,
}: {
  data: AdminBrokerageData;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Offer creation
  const [offerName, setOfferName] = useState("");
  const [offerParty, setOfferParty] = useState<"owner" | "tenant" | "both">("tenant");
  const [offerPct, setOfferPct] = useState("100");

  // Deal brokerage assignment
  const [dealId, setDealId] = useState(data.deals[0]?.id || "");
  const [ownerType, setOwnerType] = useState<BrokerageType>("standard_one_month");
  const [ownerReason, setOwnerReason] = useState("");
  const [tenantType, setTenantType] = useState<BrokerageType>("standard_one_month");
  const [tenantReason, setTenantReason] = useState("");

  // Cash collection form
  const [cashByEntry, setCashByEntry] = useState<Record<string, string>>({});
  const [noteByEntry, setNoteByEntry] = useState<Record<string, string>>({});

  async function createOffer(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/brokerage/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        offerName,
        applicableParty: offerParty,
        discountPercentage: offerPct ? Number(offerPct) : null,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg({ type: "err", text: json.error || "Could not create offer." });
      return;
    }
    setOfferName("");
    setMsg({ type: "ok", text: `Promotional offer "${json.offer.offer_name}" created.` });
    router.refresh();
  }

  async function toggleOffer(id: string, isActive: boolean) {
    const res = await fetch("/api/admin/brokerage/offers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive }),
    });
    if (res.ok) router.refresh();
  }

  async function generateEntries(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!dealId) {
      setMsg({ type: "err", text: "Select a deal first." });
      return;
    }
    const res = await fetch("/api/admin/brokerage/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dealId,
        owner: { brokerageType: ownerType, reason: ownerReason },
        tenant: { brokerageType: tenantType, reason: tenantReason },
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg({ type: "err", text: json.error || "Could not create brokerage entries." });
      return;
    }
    setMsg({
      type: "ok",
      text: "Owner & Tenant brokerage entries and immutable ledger rows created.",
    });
    router.refresh();
  }

  async function recordCash(entryId: string) {
    setMsg(null);
    const amount = Number(cashByEntry[entryId] || 0);
    if (!(amount > 0)) {
      setMsg({ type: "err", text: "Enter a valid cash amount > ₹0." });
      return;
    }
    const res = await fetch("/api/brokerage/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brokerageEntryId: entryId,
        amount,
        notes: noteByEntry[entryId] || undefined,
        collectionMethod: "Cash",
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg({ type: "err", text: json.error || "Cash collection failed." });
      return;
    }
    setMsg({
      type: "ok",
      text: `Cash recorded! Receipt ${json.receipt.receipt_number} generated.`,
    });
    router.refresh();
  }

  async function reconcileCollection(cashCollectionId: string) {
    setMsg(null);
    const res = await fetch("/api/admin/brokerage/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cashCollectionId }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg({ type: "err", text: json.error || "Reconciliation failed." });
      return;
    }
    setMsg({ type: "ok", text: "Cash collection reconciled." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {msg && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-center gap-2 ${
            msg.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-900"
          }`}
        >
          {msg.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 text-[#16A36A]" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-700" />
          )}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Generate Owner & Tenant Brokerage Entries for a Deal */}
      <form onSubmit={generateEntries} className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
          <IndianRupee className="w-5 h-5 text-[#2563EB]" />
          Configure Deal Brokerage (Independent Owner &amp; Tenant Terms)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#10243E] mb-1">
              Select Deal
            </label>
            <select
              value={dealId}
              onChange={(e) => setDealId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
            >
              <option value="">Choose a deal</option>
              {data.deals.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.dealCode} — {formatINR(d.monthlyRent)}/mo
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#10243E]">
              Owner Brokerage Policy
            </label>
            <select
              value={ownerType}
              onChange={(e) => setOwnerType(e.target.value as BrokerageType)}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
            >
              {BROKERAGE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {ownerType !== "standard_one_month" && (
              <input
                value={ownerReason}
                onChange={(e) => setOwnerReason(e.target.value)}
                placeholder="Required reason for owner discount/waiver"
                className="w-full h-9 px-3 rounded-xl border border-[#DCE5F2] bg-white text-xs outline-none"
              />
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#10243E]">
              Tenant Brokerage Policy
            </label>
            <select
              value={tenantType}
              onChange={(e) => setTenantType(e.target.value as BrokerageType)}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-xs outline-none"
            >
              {BROKERAGE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {tenantType !== "standard_one_month" && (
              <input
                value={tenantReason}
                onChange={(e) => setTenantReason(e.target.value)}
                placeholder="Required reason for tenant discount/waiver"
                className="w-full h-9 px-3 rounded-xl border border-[#DCE5F2] bg-white text-xs outline-none"
              />
            )}
          </div>
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          Generate Party Entries &amp; Ledger Charges
        </button>
      </form>

      {/* Active Brokerage Entries & Cash Collection */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#10243E]">
          Party-Wise Brokerage Entries &amp; Cash Collections ({data.entries.length})
        </h2>
        {data.entries.length === 0 ? (
          <div className="p-6 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
            No brokerage entries created yet.
          </div>
        ) : (
          <div className="space-y-3">
            {data.entries.map((e) => (
              <div
                key={e.id}
                className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono font-bold text-[#2563EB]">
                      {e.dealCode} · {e.partyType.toUpperCase()}
                    </span>
                    <div className="text-sm font-bold text-[#10243E]">
                      Payable: {formatINR(e.finalPayable)} · Paid:{" "}
                      {formatINR(e.amountReceived)} · Balance:{" "}
                      <span className="text-red-700">{formatINR(e.balanceAmount)}</span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white border border-[#DCE5F2] text-xs font-semibold">
                    {e.collectionStatus}
                  </span>
                </div>

                {e.balanceAmount > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="number"
                      min={1}
                      max={e.balanceAmount}
                      value={cashByEntry[e.id] || ""}
                      onChange={(ev) =>
                        setCashByEntry((p) => ({ ...p, [e.id]: ev.target.value }))
                      }
                      placeholder={`Cash amount (max ₹${e.balanceAmount})`}
                      className="h-9 px-3 rounded-lg border border-[#DCE5F2] bg-white text-xs outline-none"
                    />
                    <input
                      value={noteByEntry[e.id] || ""}
                      onChange={(ev) =>
                        setNoteByEntry((p) => ({ ...p, [e.id]: ev.target.value }))
                      }
                      placeholder="Cash receipt note"
                      className="flex-1 h-9 px-3 rounded-lg border border-[#DCE5F2] bg-white text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => recordCash(e.id)}
                      className="px-4 py-1.5 rounded-lg bg-[#16A36A] text-white text-xs font-semibold cursor-pointer"
                    >
                      Collect Cash &amp; Issue Receipt
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cash Reconciliation & Receipts */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#10243E]">
          Cash Collections, Receipts &amp; Reconciliation ({data.collections.length})
        </h2>
        {data.collections.length === 0 ? (
          <div className="p-6 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
            No cash collections recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E6ECF5] text-[#5B6B82]">
                  <th className="py-2.5 pr-4">Receipt</th>
                  <th className="py-2.5 pr-4">Deal</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Amount (Cash)</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.collections.map((c) => (
                  <tr key={c.id} className="border-b border-[#EDF2F7]">
                    <td className="py-2.5 pr-4 font-mono font-semibold text-[#2563EB]">
                      {c.receiptNumber || "—"}
                    </td>
                    <td className="py-2.5 pr-4 font-mono">{c.dealCode}</td>
                    <td className="py-2.5 pr-4">{formatDateIN(c.collectionDate)}</td>
                    <td className="py-2.5 pr-4 font-bold">{formatINR(c.amount)}</td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          c.reconciled
                            ? "bg-emerald-50 text-[#16A36A]"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {c.reconciled ? "Reconciled" : "Unreconciled"}
                      </span>
                    </td>
                    <td className="py-2.5 flex items-center gap-2">
                      {c.receiptId && (
                        <Link
                          href={`/dashboard/receipts/${c.receiptId}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#DCE5F2] text-xs font-semibold text-[#10243E]"
                        >
                          <Printer className="w-3 h-3" />
                          Receipt
                        </Link>
                      )}
                      {!c.reconciled && (
                        <button
                          type="button"
                          onClick={() => reconcileCollection(c.id)}
                          className="px-2.5 py-1 rounded bg-[#10243E] text-white text-xs font-semibold cursor-pointer"
                        >
                          Reconcile
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Promotional Offers Management */}
      <form onSubmit={createOffer} className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#D6A84F]" />
          Promotional Brokerage Offers ({data.offers.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            value={offerName}
            onChange={(e) => setOfferName(e.target.value)}
            placeholder="Offer name (e.g., Boisar Zero Brokerage)"
            required
            className="sm:col-span-2 h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
          />
          <select
            value={offerParty}
            onChange={(e) =>
              setOfferParty(e.target.value as "owner" | "tenant" | "both")
            }
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
          >
            <option value="tenant">Tenant Only</option>
            <option value="owner">Owner Only</option>
            <option value="both">Both Parties</option>
          </select>
          <input
            type="number"
            min={0}
            max={100}
            value={offerPct}
            onChange={(e) => setOfferPct(e.target.value)}
            placeholder="Discount %"
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#10243E] text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          Create Promotional Offer
        </button>

        {data.offers.length > 0 && (
          <div className="space-y-2 pt-2">
            {data.offers.map((o) => (
              <div
                key={o.id}
                className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex items-center justify-between text-xs"
              >
                <div>
                  <strong className="text-[#10243E]">{o.offerName}</strong> · Party:{" "}
                  <span className="capitalize">{o.applicableParty}</span> ·{" "}
                  {o.discountPercentage !== null
                    ? `${o.discountPercentage}% off`
                    : formatINR(o.fixedAmount || 0)}
                </div>
                <button
                  type="button"
                  onClick={() => toggleOffer(o.id, !o.isActive)}
                  className="px-2.5 py-1 rounded border border-[#DCE5F2] bg-white font-semibold cursor-pointer"
                >
                  {o.isActive ? "Active (Disable)" : "Inactive (Enable)"}
                </button>
              </div>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}
