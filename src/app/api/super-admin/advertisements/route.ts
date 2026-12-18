import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { createClient } from "@/lib/local-db/server";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";
import { detectAdFormatFromUrl } from "@/lib/data/ad-helpers";
import {
  loadAllAdvertisements,
  loadDashboardAdOrientation,
} from "@/lib/data/advertisements";
import { getLocalDb, persistLocalDb } from "@/lib/local-db/store";

const createAdSchema = z.object({
  title: z.string().min(2).max(120),
  subtitle: z.string().max(260).optional().default(""),
  sponsorName: z.string().min(2).max(100),
  advertiserCategory: z.enum(["agent", "broker", "external"]).optional().default("external"),
  advertiserContact: z.string().max(120).optional().default(""),
  placement: z.enum(["homepage", "auth_login", "auth_signup", "dashboard", "both", "all"]),
  sectionSlot: z
    .enum([
      "any",
      "before_locations",
      "before_categories",
      "before_featured",
      "before_recent",
      "before_corridors",
      "before_residential",
      "before_commercial",
      "before_offers",
      "before_how_it_works",
      "before_testimonials",
      "before_blogs",
    ])
    .optional()
    .default("any"),
  regionSlugs: z.array(z.string()).optional().default(["all"]),
  citySlug: z.string().optional().default(""),
  imageUrl: z.string().min(1),
  verticalImageUrl: z.string().optional().default(""),
  mobileImageUrl: z.string().optional().default(""),
  ctaText: z.string().min(1).max(40).optional().default("Learn More"),
  targetUrl: z.string().min(1).max(300).optional().default("/properties"),
  openInNewTab: z.boolean().optional().default(false),
  tags: z.array(z.string()).optional().default(["Sponsored Offer"]),
  startDate: z.string().optional().default("2026-01-01"),
  startTime: z.string().optional().default("00:00"),
  endDate: z.string().optional().default("2028-12-31"),
  endTime: z.string().optional().default("23:59"),
  recurrenceType: z
    .enum(["one_time", "fortnightly", "monthly", "quarterly", "half_yearly", "yearly", "custom"])
    .optional()
    .default("one_time"),
  priority: z.enum(["normal", "high", "premium"]).optional().default("normal"),
  remarks: z.string().max(400).optional().default(""),
  publishImmediately: z.boolean().optional().default(true),
  isFictionalDemo: z.boolean().optional().default(true),
});

const patchAdSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("set_dashboard_orientation"),
    orientation: z.enum(["horizontal", "vertical"]),
  }),
  z.object({
    action: z.literal("toggle_active"),
    id: z.string().min(1),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal("approve"),
    id: z.string().min(1),
    remarks: z.string().optional(),
  }),
  z.object({
    action: z.literal("reject"),
    id: z.string().min(1),
    reason: z.string().min(2).max(240),
  }),
  z.object({
    action: z.literal("publish"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("unpublish"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("hold"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("resume"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("enable"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("disable"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("archive"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("duplicate"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("update"),
    id: z.string().min(1),
    title: z.string().min(2).max(120).optional(),
    subtitle: z.string().max(260).optional(),
    sponsorName: z.string().min(2).max(100).optional(),
    placement: z
      .enum(["homepage", "auth_login", "auth_signup", "dashboard", "both", "all"])
      .optional(),
    sectionSlot: z.string().optional(),
    regionSlugs: z.array(z.string()).optional(),
    imageUrl: z.string().min(1).optional(),
    verticalImageUrl: z.string().optional(),
    ctaText: z.string().optional(),
    targetUrl: z.string().optional(),
    openInNewTab: z.boolean().optional(),
    startDate: z.string().optional(),
    startTime: z.string().optional(),
    endDate: z.string().optional(),
    endTime: z.string().optional(),
    recurrenceType: z.string().optional(),
    priority: z.enum(["normal", "high", "premium"]).optional(),
    remarks: z.string().optional(),
  }),
]);

export async function GET() {
  const auth = await requireStaffRolesApi(["super_admin", "regional_admin"]);
  if (auth.error || !auth.user) return auth.error!;

  const [advertisements, dashboardOrientation] = await Promise.all([
    loadAllAdvertisements(),
    loadDashboardAdOrientation(),
  ]);

  return NextResponse.json({
    advertisements,
    dashboardOrientation,
  });
}

export async function POST(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin"]);
  if (auth.error || !auth.user) return auth.error!;

  try {
    const body = createAdSchema.parse(await request.json());
    const supabase = await createClient();
    const now = new Date().toISOString();
    const adId = randomUUID();
    const campaignCode = `AD-${new Date().getFullYear()}-${adId.slice(0, 5).toUpperCase()}`;

    const { data: existing } = await supabase
      .from("advertisements")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1);

    const nextOrder =
      existing && existing[0] ? Number(existing[0].sort_order || 0) + 1 : 1;

    const { error } = await supabase.from("advertisements").insert({
      id: adId,
      campaign_code: campaignCode,
      title: body.title,
      subtitle: body.subtitle,
      sponsor_name: body.sponsorName,
      advertiser_category: body.advertiserCategory,
      advertiser_contact: body.advertiserContact || auth.user.email,
      placement: body.placement,
      section_slot: body.sectionSlot,
      region_slugs: body.regionSlugs.length > 0 ? body.regionSlugs : ["all"],
      city_slug: body.citySlug,
      image_url: body.imageUrl,
      vertical_image_url: body.verticalImageUrl || body.imageUrl,
      mobile_image_url: body.mobileImageUrl || body.imageUrl,
      media_format: detectAdFormatFromUrl(body.imageUrl),
      cta_text: body.ctaText,
      target_url: body.targetUrl,
      open_in_new_tab: body.openInNewTab,
      tags: body.tags,
      start_date: body.startDate,
      start_time: body.startTime,
      end_date: body.endDate,
      end_time: body.endTime,
      recurrence_type: body.recurrenceType,
      priority: body.priority,
      approval_status: "approved",
      is_published: body.publishImmediately,
      is_enabled: body.publishImmediately,
      is_held: false,
      is_archived: false,
      is_active: body.publishImmediately,
      rejection_reason: "",
      remarks: body.remarks,
      submitted_by_user_id: auth.user.id,
      impressions: 0,
      clicks: 0,
      unique_reach: 0,
      sort_order: nextOrder,
      is_fictional_demo: body.isFictionalDemo,
      created_at: now,
      updated_at: now,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await supabase.from("audit_logs").insert({
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: "advertisement_created",
      resource_type: "advertisements",
      resource_id: adId,
      metadata: {
        campaignCode,
        placement: body.placement,
        regionSlugs: body.regionSlugs,
        title: body.title,
      },
    });

    const advertisements = await loadAllAdvertisements();
    return NextResponse.json({ advertisements }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || "Invalid advertisement payload." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create advertisement." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin"]);
  if (auth.error || !auth.user) return auth.error!;

  try {
    const body = patchAdSchema.parse(await request.json());
    const supabase = await createClient();
    const now = new Date().toISOString();

    if (body.action === "set_dashboard_orientation") {
      await supabase.from("system_settings").upsert(
        {
          key: "dashboard_ad_config",
          value: { orientation: body.orientation },
          description:
            "Controls whether user dashboards (Owner/Tenant/Broker) render advertisements horizontally or vertically.",
          updated_by: auth.user.id,
          updated_at: now,
        },
        { onConflict: "key" }
      );

      await supabase.from("audit_logs").insert({
        actor_user_id: auth.user.id,
        actor_role: auth.role,
        action: "dashboard_ad_orientation_updated",
        resource_type: "system_settings",
        resource_id: "dashboard_ad_config",
        metadata: { orientation: body.orientation },
      });

      return NextResponse.json({ dashboardOrientation: body.orientation });
    }

    const db = getLocalDb();

    if (body.action === "duplicate") {
      const source = db.advertisements.find((a) => String(a.id) === body.id);
      if (!source) {
        return NextResponse.json({ error: "Advertisement not found." }, { status: 404 });
      }
      const copyId = randomUUID();
      db.advertisements.push({
        ...source,
        id: copyId,
        campaign_code: `AD-${new Date().getFullYear()}-${copyId.slice(0, 5).toUpperCase()}`,
        title: `${source.title} (Copy)`,
        is_published: false,
        is_enabled: false,
        is_active: false,
        impressions: 0,
        clicks: 0,
        unique_reach: 0,
        created_at: now,
        updated_at: now,
      });
      persistLocalDb();
    } else if (body.action === "toggle_active") {
      await supabase
        .from("advertisements")
        .update({
          is_active: body.isActive,
          is_enabled: body.isActive,
          is_published: body.isActive,
          is_held: false,
          updated_at: now,
        })
        .eq("id", body.id);
    } else if (body.action === "approve") {
      // Independent separation: approval does NOT automatically publish
      await supabase
        .from("advertisements")
        .update({
          approval_status: "approved",
          rejection_reason: "",
          remarks: body.remarks ?? "Approved by Super Admin",
          updated_at: now,
        })
        .eq("id", body.id);
    } else if (body.action === "reject") {
      await supabase
        .from("advertisements")
        .update({
          approval_status: "rejected",
          is_published: false,
          is_enabled: false,
          is_active: false,
          rejection_reason: body.reason,
          updated_at: now,
        })
        .eq("id", body.id);
    } else if (body.action === "publish") {
      await supabase
        .from("advertisements")
        .update({
          approval_status: "approved",
          is_published: true,
          is_enabled: true,
          is_held: false,
          is_active: true,
          updated_at: now,
        })
        .eq("id", body.id);
    } else if (body.action === "unpublish") {
      await supabase
        .from("advertisements")
        .update({ is_published: false, is_active: false, updated_at: now })
        .eq("id", body.id);
    } else if (body.action === "hold") {
      await supabase
        .from("advertisements")
        .update({ is_held: true, is_active: false, updated_at: now })
        .eq("id", body.id);
    } else if (body.action === "resume") {
      await supabase
        .from("advertisements")
        .update({ is_held: false, is_active: true, updated_at: now })
        .eq("id", body.id);
    } else if (body.action === "enable") {
      await supabase
        .from("advertisements")
        .update({ is_enabled: true, is_active: true, updated_at: now })
        .eq("id", body.id);
    } else if (body.action === "disable") {
      await supabase
        .from("advertisements")
        .update({ is_enabled: false, is_active: false, updated_at: now })
        .eq("id", body.id);
    } else if (body.action === "archive") {
      await supabase
        .from("advertisements")
        .update({
          is_archived: true,
          is_published: false,
          is_enabled: false,
          is_active: false,
          updated_at: now,
        })
        .eq("id", body.id);
    } else {
      const updates: Record<string, unknown> = { updated_at: now };
      if (body.title !== undefined) updates.title = body.title;
      if (body.subtitle !== undefined) updates.subtitle = body.subtitle;
      if (body.sponsorName !== undefined) updates.sponsor_name = body.sponsorName;
      if (body.placement !== undefined) updates.placement = body.placement;
      if (body.sectionSlot !== undefined) updates.section_slot = body.sectionSlot;
      if (body.regionSlugs !== undefined) updates.region_slugs = body.regionSlugs;
      if (body.imageUrl !== undefined) {
        updates.image_url = body.imageUrl;
        updates.media_format = detectAdFormatFromUrl(body.imageUrl);
      }
      if (body.verticalImageUrl !== undefined) {
        updates.vertical_image_url = body.verticalImageUrl;
      }
      if (body.ctaText !== undefined) updates.cta_text = body.ctaText;
      if (body.targetUrl !== undefined) updates.target_url = body.targetUrl;
      if (body.openInNewTab !== undefined) updates.open_in_new_tab = body.openInNewTab;
      if (body.startDate !== undefined) updates.start_date = body.startDate;
      if (body.startTime !== undefined) updates.start_time = body.startTime;
      if (body.endDate !== undefined) updates.end_date = body.endDate;
      if (body.endTime !== undefined) updates.end_time = body.endTime;
      if (body.recurrenceType !== undefined) updates.recurrence_type = body.recurrenceType;
      if (body.priority !== undefined) updates.priority = body.priority;
      if (body.remarks !== undefined) updates.remarks = body.remarks;

      await supabase.from("advertisements").update(updates).eq("id", body.id);
    }

    await supabase.from("audit_logs").insert({
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: `advertisement_${body.action}`,
      resource_type: "advertisements",
      resource_id: body.id,
      metadata: {},
    });

    const advertisements = await loadAllAdvertisements();
    return NextResponse.json({ advertisements });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update advertisement." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin"]);
  if (auth.error || !auth.user) return auth.error!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing advertisement id." }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.from("advertisements").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from("audit_logs").insert({
    actor_user_id: auth.user.id,
    actor_role: auth.role,
    action: "advertisement_deleted",
    resource_type: "advertisements",
    resource_id: id,
    metadata: {},
  });

  const advertisements = await loadAllAdvertisements();
  return NextResponse.json({ advertisements });
}
