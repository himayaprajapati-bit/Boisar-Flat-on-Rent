import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/local-db/server";
import { generateUniqueEnquiryCode } from "@/lib/deals/workflow";
import { checkRateLimit } from "@/lib/security/rate-limit";

const enquirySchema = z.object({
  propertyCode: z.string().min(3),
  fullName: z.string().min(2),
  mobile: z.string().regex(/^[6-9]\d{9}$/),
  email: z.string().email(),
  preferredVisitDate: z.string().min(1),
  notes: z.string().max(500).optional(),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      {
        error:
          "Please sign in or register as a Tenant to submit a verified enquiry and track scheduled site visits.",
        requiresLogin: true,
      },
      { status: 401 }
    );
  }

  const rl = checkRateLimit(`enquiry:${user.id}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many enquiry requests. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  const body = await request.json();
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid enquiry input." },
      { status: 400 }
    );
  }

  const d = parsed.data;

  const { data: prop, error: propErr } = await supabase
    .from("properties")
    .select("id, property_code, title, status, submitted_by_user_id")
    .eq("property_code", d.propertyCode)
    .eq("status", "approved")
    .is("deleted_at", null)
    .maybeSingle();

  if (propErr) {
    return NextResponse.json(
      {
        error:
          "Database tables are not initialized yet. Apply supabase/migrations/0001–0004 before submitting live enquiries.",
      },
      { status: 503 }
    );
  }

  if (!prop) {
    return NextResponse.json(
      { error: "Approved property record not found in database." },
      { status: 404 }
    );
  }

  const { data: tenantRow } = await supabase
    .from("tenant_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  const enquiryCode = generateUniqueEnquiryCode(
    `ENQ-${prop.property_code.replace("FOR-", "")}`
  );

  const { data: created, error: insErr } = await supabase
    .from("enquiries")
    .insert({
      enquiry_code: enquiryCode,
      property_id: prop.id,
      tenant_id: tenantRow?.id || null,
      inquirer_user_id: user.id,
      inquirer_name: d.fullName,
      inquirer_email: d.email,
      inquirer_mobile: d.mobile,
      preferred_visit_date: d.preferredVisitDate,
      notes: d.notes || null,
      status: "New",
      created_by: user.id,
      updated_by: user.id,
    })
    .select("id, enquiry_code, status")
    .single();

  if (insErr) {
    return NextResponse.json({ error: insErr.message }, { status: 400 });
  }

  const notifPayloads = [
    {
      user_id: user.id,
      channel: "in_app",
      event_type: "new_enquiry",
      title: `Enquiry ${created.enquiry_code} Submitted`,
      body: `Your site visit interest for ${prop.title} has been received by Operations.`,
    },
  ];

  if (prop.submitted_by_user_id && prop.submitted_by_user_id !== user.id) {
    notifPayloads.push({
      user_id: prop.submitted_by_user_id,
      channel: "in_app",
      event_type: "new_enquiry",
      title: `New Verified Enquiry on ${prop.property_code}`,
      body: `Enquiry ${created.enquiry_code} was submitted for ${prop.title}. Operations will coordinate verification and visit scheduling.`,
    });
  }

  await supabase.from("notifications").insert(notifPayloads);

  return NextResponse.json({
    ok: true,
    id: created.id,
    enquiryCode: created.enquiry_code,
    status: created.status,
  });
}
