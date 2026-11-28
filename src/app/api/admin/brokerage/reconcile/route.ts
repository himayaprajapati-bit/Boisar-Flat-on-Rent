import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin-api";

const schema = z.object({
  cashCollectionId: z.string().uuid(),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cashCollectionId." }, { status: 400 });
  }

  const { data: updated, error } = await auth.supabase
    .from("cash_collections")
    .update({
      reconciled: true,
      reconciled_by: auth.user.id,
      reconciled_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.cashCollectionId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "cash_collection_reconciled",
    resource_type: "cash_collection",
    resource_id: updated.id,
    details: { amount: updated.amount },
  });

  return NextResponse.json({ ok: true, collection: updated });
}
