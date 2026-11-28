import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";
import {
  deriveCollectionStatusAfterPayment,
  generateReceiptNumber,
} from "@/lib/brokerage/calculator";

const collectionSchema = z.object({
  brokerageEntryId: z.string().uuid(),
  amount: z.number().positive(),
  collectionDate: z.string().optional(),
  notes: z.string().max(400).optional(),
  collectionMethod: z.literal("Cash").default("Cash"),
});

export async function POST(request: Request) {
  const auth = await requireStaffRolesApi(["field_agent", "admin", "super_admin"]);
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = collectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid cash collection payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;

  const { data: entry, error: entryErr } = await auth.supabase
    .from("brokerage_entries")
    .select(
      "id, deal_id, party_type, party_user_id, final_payable_amount, amount_received, balance_amount, deals(deal_code, agent_id, agent_profiles(user_id))"
    )
    .eq("id", d.brokerageEntryId)
    .maybeSingle();

  if (entryErr || !entry) {
    return NextResponse.json({ error: "Brokerage entry not found." }, { status: 404 });
  }

  const deal = Array.isArray(entry.deals) ? entry.deals[0] : entry.deals;
  const dealObj = deal as {
    deal_code?: string;
    agent_profiles?: { user_id?: string } | { user_id?: string }[] | null;
  } | null;

  if (auth.role === "field_agent") {
    const ag = Array.isArray(dealObj?.agent_profiles)
      ? dealObj?.agent_profiles[0]
      : dealObj?.agent_profiles;
    if (ag?.user_id !== auth.user.id) {
      return NextResponse.json(
        { error: "Agents may collect cash only for their assigned deals." },
        { status: 403 }
      );
    }
  }

  const remaining = Number(entry.balance_amount);
  if (d.amount > remaining) {
    return NextResponse.json(
      {
        error: `Collection amount (₹${d.amount}) exceeds outstanding balance (₹${remaining}).`,
      },
      { status: 400 }
    );
  }

  const { data: collection, error: colErr } = await auth.supabase
    .from("cash_collections")
    .insert({
      brokerage_entry_id: entry.id,
      deal_id: entry.deal_id,
      collected_by: auth.user.id,
      collection_method: "Cash",
      amount: d.amount,
      collection_date: d.collectionDate || new Date().toISOString().slice(0, 10),
      notes: d.notes || null,
    })
    .select("*")
    .single();

  if (colErr) {
    return NextResponse.json({ error: colErr.message }, { status: 400 });
  }

  let payerName = `${entry.party_type.toUpperCase()} Party`;
  if (entry.party_user_id) {
    const { data: prof } = await auth.supabase
      .from("profiles")
      .select("full_name")
      .eq("id", entry.party_user_id)
      .maybeSingle();
    if (prof?.full_name) payerName = prof.full_name;
  }

  const receiptNumber = generateReceiptNumber();
  const { data: receipt, error: rcpErr } = await auth.supabase
    .from("receipts")
    .insert({
      receipt_number: receiptNumber,
      cash_collection_id: collection.id,
      brokerage_entry_id: entry.id,
      deal_id: entry.deal_id,
      payer_user_id: entry.party_user_id || null,
      payer_name: payerName,
      party_type: entry.party_type,
      amount: d.amount,
      payment_method: "Cash",
      issued_by: auth.user.id,
    })
    .select("*")
    .single();

  if (rcpErr) {
    return NextResponse.json({ error: rcpErr.message }, { status: 400 });
  }

  const newTotalReceived = Number(entry.amount_received) + d.amount;
  const newStatus = deriveCollectionStatusAfterPayment(
    Number(entry.final_payable_amount),
    newTotalReceived
  );

  await auth.supabase
    .from("brokerage_entries")
    .update({
      amount_received: newTotalReceived,
      collection_status: newStatus,
      updated_by: auth.user.id,
    })
    .eq("id", entry.id);

  await auth.supabase.from("financial_ledger").insert({
    brokerage_entry_id: entry.id,
    deal_id: entry.deal_id,
    cash_collection_id: collection.id,
    receipt_id: receipt.id,
    entry_type: "cash_collection",
    amount: d.amount,
    reason: d.notes || `Cash collection receipt ${receiptNumber}`,
    actor_id: auth.user.id,
  });

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "cash_collected",
    resource_type: "cash_collection",
    resource_id: collection.id,
    details: {
      receipt_number: receiptNumber,
      deal_code: dealObj?.deal_code,
      amount: d.amount,
      party_type: entry.party_type,
    },
  });

  if (entry.party_user_id) {
    await auth.supabase.from("notifications").insert({
      user_id: entry.party_user_id,
      channel: "in_app",
      event_type: "brokerage_receipt",
      title: `Cash Receipt Issued: ${receiptNumber}`,
      body: `Received ₹${d.amount.toLocaleString("en-IN")} in Cash toward ${dealObj?.deal_code || "your deal"}.`,
      metadata: { receipt_id: receipt.id, receipt_number: receiptNumber },
    });
  }

  return NextResponse.json({
    ok: true,
    collection,
    receipt,
    collectionStatus: newStatus,
  });
}
