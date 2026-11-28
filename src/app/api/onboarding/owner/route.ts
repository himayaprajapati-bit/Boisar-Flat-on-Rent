import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/local-db/server";

const ownerOnboardingSchema = z.object({
  fullName: z.string().min(2),
  mobile: z.string().regex(/^[6-9]\d{9}$/),
  preferredContactMethod: z.enum(["phone", "whatsapp", "email"]),
  avatarPath: z.string().optional().nullable(),
  residentialAddress: z.string().min(10),
  identityDocPath: z.string().min(3),
  ownershipProofPath: z.string().min(3),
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
  const parsed = ownerOnboardingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid owner onboarding data." },
      { status: 400 }
    );
  }

  const d = parsed.data;

  // Verify caller holds owner or super_admin role
  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const isAuthorized = roleRows?.some(
    (r) => r.role === "owner" || r.role === "super_admin"
  );
  if (!isAuthorized) {
    return NextResponse.json({ error: "Forbidden for current role." }, { status: 403 });
  }

  const { error: profileErr } = await supabase
    .from("profiles")
    .update({
      full_name: d.fullName,
      mobile: d.mobile,
      preferred_contact_method: d.preferredContactMethod,
      avatar_path: d.avatarPath || null,
    })
    .eq("id", user.id);

  if (profileErr) {
    return NextResponse.json({ error: profileErr.message }, { status: 400 });
  }

  const { error: ownerErr } = await supabase
    .from("owner_profiles")
    .upsert(
      {
        user_id: user.id,
        residential_address: d.residentialAddress,
        identity_doc_path: d.identityDocPath,
        ownership_proof_path: d.ownershipProofPath,
        declaration_accepted: true,
        declaration_accepted_at: new Date().toISOString(),
        updated_by: user.id,
      },
      { onConflict: "user_id" }
    );

  if (ownerErr) {
    return NextResponse.json({ error: ownerErr.message }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    smsOtpConfigured: Boolean(process.env.SMS_PROVIDER && process.env.SMS_API_KEY),
  });
}
