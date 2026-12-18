import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";
import { LEAD_STAGES } from "@/lib/crm/enterprise-types";
import { getLocalDb, persistLocalDb } from "@/lib/local-db/store";
import { maskPhoneNumber } from "@/lib/utils";

const createLeadSchema = z.object({
  leadName: z.string().min(2).max(100),
  mobile: z.string().min(8).max(16),
  email: z.string().email().optional().or(z.literal("")),
  regionSlug: z.string().min(2),
  propertyTitle: z.string().min(2).max(160),
  assignedAgentName: z.string().optional().default("Rohan Kulkarni"),
  notes: z.string().max(400).optional().default(""),
});

const patchLeadSchema = z.object({
  id: z.string().min(1),
  stage: z.enum(LEAD_STAGES as [string, ...string[]]).optional(),
  assignedAgentName: z.string().optional(),
  followUpAt: z.string().nullable().optional(),
  lostReason: z.string().nullable().optional(),
  notes: z.string().max(500).optional(),
});

export async function GET() {
  const auth = await requireStaffRolesApi([
    "super_admin",
    "regional_admin",
    "operations_admin",
    "admin",
  ]);
  if (auth.error || !auth.user) return auth.error!;

  const db = getLocalDb();
  let leads = db.crm_leads || [];

  if (auth.role === "regional_admin") {
    const assign = db.regional_admin_assignments.find(
      (a) => String(a.user_id) === auth.user!.id && a.is_active !== false
    );
    const regions = Array.isArray(assign?.region_slugs)
      ? assign.region_slugs.map(String)
      : [];
    if (regions.length > 0) {
      leads = leads.filter((l) => regions.includes(String(l.region_slug)));
    }
  }

  return NextResponse.json({ leads });
}

export async function POST(request: Request) {
  const auth = await requireStaffRolesApi([
    "super_admin",
    "regional_admin",
    "operations_admin",
    "admin",
  ]);
  if (auth.error || !auth.user) return auth.error!;

  try {
    const body = createLeadSchema.parse(await request.json());
    const db = getLocalDb();
    const now = new Date().toISOString();

    const cleanEmail = (body.email || "").trim().toLowerCase();
    const duplicate = cleanEmail
      ? db.crm_leads.find(
          (l) =>
            String(l.email).toLowerCase() === cleanEmail &&
            String(l.property_title).toLowerCase() ===
              body.propertyTitle.toLowerCase()
        )
      : undefined;
    if (duplicate) {
      return NextResponse.json(
        { error: `Duplicate enquiry detected (already tracked as ${duplicate.lead_code}).` },
        { status: 409 }
      );
    }

    const leadCode = `LD-${new Date().getFullYear()}-${String(
      db.crm_leads.length + 1
    ).padStart(3, "0")}`;

    db.crm_leads.unshift({
      id: crypto.randomUUID(),
      lead_code: leadCode,
      lead_name: body.leadName,
      mobile_masked: maskPhoneNumber(body.mobile),
      email: body.email || "",
      region_slug: body.regionSlug,
      property_title: body.propertyTitle,
      stage: "New Enquiry",
      assigned_agent_name: body.assignedAgentName,
      follow_up_at: null,
      lost_reason: null,
      notes: body.notes,
      created_at: now,
      updated_at: now,
    });
    persistLocalDb();

    return NextResponse.json({ leads: db.crm_leads }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || "Invalid CRM lead payload." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Failed to create lead." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireStaffRolesApi([
    "super_admin",
    "regional_admin",
    "operations_admin",
    "admin",
  ]);
  if (auth.error || !auth.user) return auth.error!;

  try {
    const body = patchLeadSchema.parse(await request.json());
    const db = getLocalDb();
    const lead = db.crm_leads.find((l) => String(l.id) === body.id);
    if (!lead) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }

    if (body.stage !== undefined) lead.stage = body.stage;
    if (body.assignedAgentName !== undefined) lead.assigned_agent_name = body.assignedAgentName;
    if (body.followUpAt !== undefined) lead.follow_up_at = body.followUpAt;
    if (body.lostReason !== undefined) lead.lost_reason = body.lostReason;
    if (body.notes !== undefined) lead.notes = body.notes;
    lead.updated_at = new Date().toISOString();

    db.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: "crm_lead_updated",
      resource_type: "crm_leads",
      resource_id: body.id,
      metadata: { stage: lead.stage },
      created_at: new Date().toISOString(),
    });
    persistLocalDb();

    return NextResponse.json({ leads: db.crm_leads });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid lead update." }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update lead." }, { status: 500 });
  }
}
