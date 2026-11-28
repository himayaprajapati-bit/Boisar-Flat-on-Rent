import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Building2, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/local-db/server";
import { getAuthenticatedContext } from "@/lib/auth/session";
import { formatDateIN, formatINR } from "@/lib/utils";
import { PrintButton } from "@/components/dashboard/PrintButton";

export default async function CashReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    redirect("/login");
  }

  const { id } = await params;
  const supabase = await createClient();

  const { data: receipt } = await supabase
    .from("receipts")
    .select(
      "id, receipt_number, payer_user_id, payer_name, party_type, amount, payment_method, issued_by, issued_at, deals(deal_code, properties(title, property_code))"
    )
    .eq("id", id)
    .maybeSingle();

  if (!receipt) {
    notFound();
  }

  const isAdmin = ctx.role === "admin" || ctx.role === "super_admin";
  if (
    !isAdmin &&
    receipt.payer_user_id !== ctx.userId &&
    receipt.issued_by !== ctx.userId
  ) {
    notFound();
  }

  const deal = Array.isArray(receipt.deals) ? receipt.deals[0] : receipt.deals;
  const dealObj = deal as {
    deal_code?: string;
    properties?:
      | { title?: string; property_code?: string }
      | { title?: string; property_code?: string }[]
      | null;
  } | null;
  const prop = Array.isArray(dealObj?.properties)
    ? dealObj?.properties[0]
    : dealObj?.properties;

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F7F9FC] py-10 px-4 print:bg-white print:py-0">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between print:hidden">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          <PrintButton />
        </div>

        <div className="card-surface p-8 sm:p-10 space-y-6 print:shadow-none print:border-slate-300">
          <div className="flex items-start justify-between border-b border-[#E6ECF5] pb-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#10243E] text-[#D6A84F] flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <div className="text-lg font-bold text-[#10243E]">Flat on Rent</div>
                <div className="text-xs text-[#5B6B82]">
                  Official Cash Brokerage Receipt
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-[#5B6B82]">Receipt Number</div>
              <div className="text-sm font-mono font-bold text-[#10243E]">
                {receipt.receipt_number}
              </div>
              <div className="text-xs text-[#5B6B82] mt-1">
                {formatDateIN(receipt.issued_at)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-[#5B6B82]">Received From</div>
              <div className="font-bold text-[#10243E] mt-0.5">
                {receipt.payer_name}
              </div>
              <div className="text-xs text-[#5B6B82] capitalize">
                Party: {receipt.party_type}
              </div>
            </div>

            <div>
              <div className="text-xs text-[#5B6B82]">Deal &amp; Property</div>
              <div className="font-mono font-bold text-[#2563EB] mt-0.5">
                {dealObj?.deal_code || "Deal"} · {prop?.property_code || ""}
              </div>
              <div className="text-xs text-[#10243E]">{prop?.title || ""}</div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#F7F9FC] border border-[#DCE5F2] flex items-center justify-between">
            <div>
              <div className="text-xs text-[#5B6B82]">
                Payment Method: <strong className="text-[#10243E]">{receipt.payment_method}</strong>
              </div>
              <div className="inline-flex items-center gap-1 text-xs text-[#16A36A] font-semibold mt-1">
                <CheckCircle2 className="w-4 h-4" />
                Recorded in Immutable Financial Ledger
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#5B6B82]">Amount Received</div>
              <div className="text-2xl font-extrabold text-[#10243E]">
                {formatINR(Number(receipt.amount))}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#5B6B82] leading-relaxed border-t border-[#EDF2F7] pt-4">
            This receipt is an immutable platform record generated for transparent
            written accounting and reconciliation. Applicable taxes (such as GST where
            applicable) and statutory documentation remain subject to professional
            legal and accounting review.
          </p>
        </div>
      </div>
    </div>
  );
}
