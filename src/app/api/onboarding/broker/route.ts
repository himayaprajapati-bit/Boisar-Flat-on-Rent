import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/local-db/server";

const brokerOnboardingSchema = z.object({
  fullName: z.string().min(2),
  mobile: z.string().regex(/^[6-9]\d{9}$/),
  avatarPath: z.string().optional().nullable(),
  businessName: z.string().min(2),
  businessAddress: z.string().min(8),
  serviceLocationIds: z.array(z.string().uuid()).min(1),
  experienceYears: z.number().int().min(0).max(70),
  propertySpecialization: z.string().min(2),
  reraRegistrationNumber: z.string().max(120).optional(),
  identityDocPath: z.string().min(3),
  businessDocPath: z.string().min(3),
  declarationAccepted: z.literal(true),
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
  const parsed = brokerOnboardingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid broker onboarding data." },
      { status: 400 }
    );
  }

  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const isBroker = roleRows?.some(
    (r) => r.role === "broker" || r.role === "super_admin"
  );
  if (!isBroker) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const d = parsed.data;

  const { error: profErr } = await supabase
    .from("profiles")
    .update({
      full_name: d.fullName,
      mobile: d.mobile,
      avatar_path: d.avatarPath || null,
    })
    .eq("id", user.id);

  if (profErr) {
    return NextResponse.json({ error: profErr.message }, { status: 400 });
  }

  // Note: Brokers can NEVER self-approve; approval_status stays controlled by Admin.
  const { data: existing } = await supabase
    .from("broker_profiles")
    .select("approval_status")
    .eq("user_id", user.id)
    .maybeSingle();

  const { error: brokErr } = await supabase
    .from("broker_profiles")
    .upsert(
      {
        user_id: user.id,
        business_name: d.businessName,
        business_address: d.businessAddress,
        service_location_ids: d.serviceLocationIds,
        experience_years: d.experienceYears,
        property_specialization: d.propertySpecialization,
        rera_registration_number: d.reraRegistrationNumber || null,
        identity_doc_path: d.identityDocPath,
        business_doc_path: d.businessDocPath,
        declaration_accepted: true,
        approval_status: existing?.approval_status || "pending",
        updated_by: user.id,
      },
      { onConflict: "user_id" }
    );

  if (brokErr) {
    return NextResponse.json({ error: brokErr.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
