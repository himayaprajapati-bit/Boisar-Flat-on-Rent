import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";
import { detectAdFormatFromUrl } from "@/lib/data/ad-helpers";
import { mapRowToAd } from "@/lib/data/advertisements";
import { getLocalDb, persistLocalDb } from "@/lib/local-db/store";

const submitBrokerAdSchema = z.object({
  title: z.string().min(3).max(120),
  subtitle: z.string().max(240).optional().default(""),
  sponsorName: z.string().min(2).max(100),
  regionSlug: z.string().min(2).default("palghar-district"),
  placement: z.enum(["homepage", "dashboard", "both"]).default("both"),
  imageUrl: z.string().min(1),
  targetUrl: z.string().min(1).default("/properties"),
  ctaText: z.string().min(1).max(35).default("View Listings"),
  startDate: z.string().optional().default("2026-12-18"),
  endDate: z.string().optional().default("2027-03-31"),
});

export async function GET() {
  const auth = await requireStaffRolesApi(["broker", "admin", "super_admin"]);
  if (auth.error || !auth.user) return auth.error!;

  const db = getLocalDb();
  const plans = db.subscription_plans.filter((p) => p.is_active !== false);
  const mySubscription =
    db.user_subscriptions.find((s) => String(s.user_id) === auth.user!.id) || null;
  const myPlan = mySubscription
    ? db.subscription_plans.find((p) => String(p.id) === String(mySubscription.plan_id))
    : null;
  const myAds = db.advertisements
    .filter((a) => String(a.submitted_by_user_id) === auth.user!.id)
    .map(mapRowToAd);

  return NextResponse.json({
    plans,
    mySubscription,
    myPlan,
    myAds,
  });
}

export async function POST(request: Request) {
  const auth = await requireStaffRolesApi(["broker", "super_admin"]);
  if (auth.error || !auth.user) return auth.error!;

  try {
    const body = submitBrokerAdSchema.parse(await request.json());
    const db = getLocalDb();
    const now = new Date().toISOString();

    const govRow = db.system_settings.find((s) => s.key === "platform_governance");
    const maxAdsDefault = Number(
      (govRow?.value as { defaultMaxAgentActiveAds?: number } | undefined)
        ?.defaultMaxAgentActiveAds ?? 3
    );

    const activeOrPendingCount = db.advertisements.filter(
      (a) =>
        String(a.submitted_by_user_id) === auth.user!.id &&
        a.approval_status !== "rejected" &&
        !a.is_archived
    ).length;

    if (auth.role === "broker" && activeOrPendingCount >= maxAdsDefault) {
      return NextResponse.json(
        {
          error: `Submission limit reached (maximum ${maxAdsDefault} active/pending advertisements permitted per agent).`,
        },
        { status: 403 }
      );
    }

    const adId = crypto.randomUUID();
    const campaignCode = `AD-${new Date().getFullYear()}-${adId.slice(0, 5).toUpperCase()}`;

    // Submitted broker/agent advertisements strictly enter Pending Approval queue
    db.advertisements.unshift({
      id: adId,
      campaign_code: campaignCode,
      title: body.title,
      subtitle: body.subtitle,
      sponsor_name: body.sponsorName,
      advertiser_category: "broker",
      advertiser_contact: auth.user.email,
      placement: body.placement,
      section_slot: "any",
      region_slugs: [body.regionSlug],
      city_slug: body.regionSlug,
      image_url: body.imageUrl,
      vertical_image_url: body.imageUrl,
      mobile_image_url: body.imageUrl,
      media_format: detectAdFormatFromUrl(body.imageUrl),
      cta_text: body.ctaText,
      target_url: body.targetUrl,
      open_in_new_tab: false,
      tags: ["Partner Broker", body.regionSlug],
      start_date: body.startDate,
      start_time: "00:00",
      end_date: body.endDate,
      end_time: "23:59",
      recurrence_type: "monthly",
      priority: "normal",
      approval_status: "pending",
      is_published: false,
      is_enabled: false,
      is_held: false,
      is_archived: false,
      is_active: false,
      rejection_reason: "",
      remarks: "Submitted by Broker — awaiting Super Admin review.",
      submitted_by_user_id: auth.user.id,
      impressions: 0,
      clicks: 0,
      unique_reach: 0,
      sort_order: db.advertisements.length + 1,
      is_fictional_demo: false,
      created_at: now,
      updated_at: now,
    });

    db.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: "broker_ad_submitted_for_approval",
      resource_type: "advertisements",
      resource_id: adId,
      metadata: { regionSlug: body.regionSlug, campaignCode },
      created_at: now,
    });
    persistLocalDb();

    return NextResponse.json({
      ok: true,
      campaignCode,
      myAds: db.advertisements
        .filter((a) => String(a.submitted_by_user_id) === auth.user!.id)
        .map(mapRowToAd),
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || "Invalid advertisement submission." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Could not submit advertisement." },
      { status: 500 }
    );
  }
}
