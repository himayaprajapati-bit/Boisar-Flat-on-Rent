import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin-api";

const adjustSchema = z.object({
  brokerageEntryId: z.string().uuid(),
  entryType: z.enum(["reversal", "adjustment", "refund"]),
  amountDelta: z.number().refine((v) => v !== 0, "Adjustment amount cannot be zero"),
  reason: z.string().min(5, "An explanation of at least 5 characters is required"),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = adjustSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid adjustment request." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { data: entry, error: fetchErr } = await auth.supabase
    .from("brokerage_entries")
    .select("id, deal_id, final_payable_amount, amount_received")
    .eq("id", d.brokerageEntryId)
    .maybeSingle();

  if (fetchErr || !entry) {
    return NextResponse.json({ error: "Brokerage entry not found." }, { status: 404 });
  }

  // Append immutable ledger correction record (never edit or delete existing ledger rows)
  const { error: ledgerErr } = await auth.supabase.from("financial_ledger").insert({
    brokerage_entry_id: entry.id,
    deal_id: entry.deal_id,
    entry_type: d.entryType,
    amount: d.amountDelta,
    reason: d.reason,
    actor_id: auth.user.id,
  });

  if (ledgerErr) {
    return NextResponse.json({ error: ledgerErr.message }, { status: 400 });
  }

  let nextPayable = Number(entry.final_payable_amount);
  let nextReceived = Number(entry.amount_received);
  let nextStatus: "Adjusted" | "Refunded" | "Paid" | "Pending" = "Adjusted";

  if (d.entryType === "refund") {
    nextReceived = Math.max(0, nextReceived - Math.abs(d.amountDelta));
    nextStatus = "Refunded";
  } else {
    nextPayable = Math.max(0, nextPayable + d.amountDelta);
    nextStatus = nextPayable <= nextReceived ? "Paid" : "Adjusted";
  }

  await auth.supabase
    .from("brokerage_entries")
    .update({
      final_payable_amount: nextPayable,
      amount_received: nextReceived,
      collection_status: nextStatus,
      adjustment_reason: d.reason,
      updated_by: auth.user.id,
    })
    .eq("id", entry.id);

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: `brokerage_${d.entryType}`,
    resource_type: "brokerage_entry",
    resource_id: entry.id,
    details: {
      entry_type: d.entryType,
      amount_delta: d.amountDelta,
      reason: d.reason,
    },
  });

  return NextResponse.json({
    ok: true,
    finalPayable: nextPayable,
    amountReceived: nextReceived,
    collectionStatus: nextStatus,
  });
}
