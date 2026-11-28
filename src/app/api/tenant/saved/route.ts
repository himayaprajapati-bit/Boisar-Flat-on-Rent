import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/local-db/server";

const schema = z.object({
  propertyId: z.string().uuid(),
  action: z.enum(["save", "unsave"]),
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
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { data: tenantRow } = await supabase
    .from("tenant_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!tenantRow) {
    return NextResponse.json(
      { error: "Only registered tenant profiles can save properties." },
      { status: 403 }
    );
  }

  if (parsed.data.action === "unsave") {
    await supabase
      .from("saved_properties")
      .delete()
      .eq("tenant_id", tenantRow.id)
      .eq("property_id", parsed.data.propertyId);
    return NextResponse.json({ ok: true, saved: false });
  }

  const { error } = await supabase.from("saved_properties").upsert(
    {
      tenant_id: tenantRow.id,
      property_id: parsed.data.propertyId,
    },
    { onConflict: "tenant_id,property_id" }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, saved: true });
}
