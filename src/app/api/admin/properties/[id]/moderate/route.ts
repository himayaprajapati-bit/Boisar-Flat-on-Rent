import { NextResponse } from "next/server";
import { z } from "zod";
import {
  requireAdminApi,
  requireRegionalListingModeratorApi,
} from "@/lib/auth/admin-api";
import { triggerWaitlistMatchesForApprovedProperty } from "@/lib/matching/run-matching";
import { invalidateMarketplaceCache } from "@/lib/data/cache";

const moderationSchema = z.object({
  status: z.enum([
    "approved",
    "rejected",
    "changes_requested",
    "on_hold",
    "suspended",
    "archived",
  ]),
  reason: z.string().max(500).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  let auth = await requireAdminApi();
  if (auth.error?.status === 403) {
    auth = await requireRegionalListingModeratorApi();
  }
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = moderationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid moderation action." },
      { status: 400 }
    );
  }

  const { status, reason } = parsed.data;
  if (status !== "approved" && (!reason || reason.trim().length < 4)) {
    return NextResponse.json(
      { error: "Provide a clear moderation reason for non-approval statuses." },
      { status: 400 }
    );
  }

  const { data: prop, error: fetchErr } = await auth.supabase
    .from("properties")
    .select("id, property_code, title, status, submitted_by_user_id")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr || !prop) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }

  const { error: updErr } = await auth.supabase
    .from("properties")
    .update({
      status,
      moderation_notes: reason || null,
      approved_by: status === "approved" ? auth.user.id : null,
      approved_at: status === "approved" ? new Date().toISOString() : null,
      updated_by: auth.user.id,
    })
    .eq("id", id);

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 400 });
  }

  await auth.supabase.from("property_status_history").insert({
    property_id: id,
    previous_status: prop.status,
    new_status: status,
    reason: reason || `Status updated to ${status}`,
    changed_by: auth.user.id,
  });

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: `property_${status}`,
    resource_type: "property",
    resource_id: id,
    details: {
      property_code: prop.property_code,
      previous_status: prop.status,
      new_status: status,
      reason: reason || null,
    },
  });

  if (prop.submitted_by_user_id) {
    const eventType =
      status === "approved"
        ? "property_approved"
        : status === "rejected"
        ? "property_rejected"
        : "property_status_updated";

    await auth.supabase.from("notifications").insert({
      user_id: prop.submitted_by_user_id,
      channel: "in_app",
      event_type: eventType,
      title: `Listing ${prop.property_code}: ${status.replace("_", " ")}`,
      body:
        reason ||
        `Your listing "${prop.title}" status is now ${status.replace("_", " ")}.`,
    });
  }

  let waitlistMatchedCount = 0;
  if (status === "approved") {
    waitlistMatchedCount = await triggerWaitlistMatchesForApprovedProperty(
      auth.supabase,
      id
    );
  }

  invalidateMarketplaceCache("approved_properties");
  return NextResponse.json({ ok: true, status, waitlistMatchedCount });
}
