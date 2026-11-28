import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/local-db/server";

const tenantProfileSchema = z.object({
  fullName: z.string().min(2),
  mobile: z.string().regex(/^[6-9]\d{9}$/),
  preferredContactMethod: z.enum(["phone", "whatsapp", "email"]),
  avatarPath: z.string().optional().nullable(),
  occupation: z.string().min(2),
  companyOrBusiness: z.string().min(2),
  familyComposition: z.string().min(2),
  adultsCount: z.number().int().min(1).max(20),
  childrenCount: z.number().int().min(0).max(20),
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
  const parsed = tenantProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid tenant profile." },
      { status: 400 }
    );
  }

  const d = parsed.data;

  const { error: profErr } = await supabase
    .from("profiles")
    .update({
      full_name: d.fullName,
      mobile: d.mobile,
      preferred_contact_method: d.preferredContactMethod,
      avatar_path: d.avatarPath || null,
    })
    .eq("id", user.id);

  if (profErr) {
    return NextResponse.json({ error: profErr.message }, { status: 400 });
  }

  const { error: tenantErr } = await supabase
    .from("tenant_profiles")
    .upsert(
      {
        user_id: user.id,
        occupation: d.occupation,
        company_or_business: d.companyOrBusiness,
        family_composition: d.familyComposition,
        adults_count: d.adultsCount,
        children_count: d.childrenCount,
        updated_by: user.id,
      },
      { onConflict: "user_id" }
    );

  if (tenantErr) {
    return NextResponse.json({ error: tenantErr.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
