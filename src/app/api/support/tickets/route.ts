import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/local-db/server";

const ticketSchema = z.object({
  subject: z.string().min(3).max(160),
  description: z.string().min(10).max(2000),
  dealId: z.string().uuid().optional().nullable(),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = ticketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid support ticket." },
      { status: 400 }
    );
  }

  const ticketCode = `TKT-${Date.now().toString().slice(-6)}`;
  const { error } = await supabase.from("complaints").insert({
    ticket_code: ticketCode,
    deal_id: parsed.data.dealId || null,
    submitted_by: user.id,
    subject: parsed.data.subject,
    description: parsed.data.description,
    status: "open",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, ticketCode });
}
