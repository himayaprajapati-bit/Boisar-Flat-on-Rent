import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { createClient } from "@/lib/local-db/server";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";
import {
  detectAdFormatFromUrl,
} from "@/lib/data/ad-helpers";
import {
  loadAllAdvertisements,
  loadDashboardAdOrientation,
} from "@/lib/data/advertisements";

const createAdSchema = z.object({
  title: z.string().min(2).max(120),
  subtitle: z.string().max(260).optional().default(""),
  sponsorName: z.string().min(2).max(100),
  placement: z.enum(["homepage", "auth_login", "auth_signup", "dashboard", "all"]),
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
  imageUrl: z.string().min(1),
  verticalImageUrl: z.string().optional().default(""),
  ctaText: z.string().min(1).max(40).optional().default("Learn More"),
  targetUrl: z.string().min(1).max(300).optional().default("/properties"),
  tags: z.array(z.string()).optional().default(["Sponsored Offer"]),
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
    action: z.literal("update"),
    id: z.string().min(1),
    title: z.string().min(2).max(120).optional(),
    subtitle: z.string().max(260).optional(),
    sponsorName: z.string().min(2).max(100).optional(),
    placement: z.enum(["homepage", "auth_login", "auth_signup", "dashboard", "all"]).optional(),
    sectionSlot: z.string().optional(),
    imageUrl: z.string().min(1).optional(),
    verticalImageUrl: z.string().optional(),
    ctaText: z.string().optional(),
    targetUrl: z.string().optional(),
  }),
]);

export async function GET() {
  const auth = await requireStaffRolesApi(["super_admin"]);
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

    const { data: existing } = await supabase
      .from("advertisements")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1);

    const nextOrder =
      existing && existing[0] ? Number(existing[0].sort_order || 0) + 1 : 1;

    const { error } = await supabase.from("advertisements").insert({
      id: adId,
      title: body.title,
      subtitle: body.subtitle,
      sponsor_name: body.sponsorName,
      placement: body.placement,
      section_slot: body.sectionSlot,
      image_url: body.imageUrl,
      vertical_image_url: body.verticalImageUrl || body.imageUrl,
      media_format: detectAdFormatFromUrl(body.imageUrl),
      cta_text: body.ctaText,
      target_url: body.targetUrl,
      tags: body.tags,
      is_active: true,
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
        placement: body.placement,
        sectionSlot: body.sectionSlot,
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

    if (body.action === "toggle_active") {
      const { error } = await supabase
        .from("advertisements")
        .update({ is_active: body.isActive, updated_at: now })
        .eq("id", body.id);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const advertisements = await loadAllAdvertisements();
      return NextResponse.json({ advertisements });
    }

    const updates: Record<string, unknown> = { updated_at: now };
    if (body.title !== undefined) updates.title = body.title;
    if (body.subtitle !== undefined) updates.subtitle = body.subtitle;
    if (body.sponsorName !== undefined) updates.sponsor_name = body.sponsorName;
    if (body.placement !== undefined) updates.placement = body.placement;
    if (body.sectionSlot !== undefined) updates.section_slot = body.sectionSlot;
    if (body.imageUrl !== undefined) {
      updates.image_url = body.imageUrl;
      updates.media_format = detectAdFormatFromUrl(body.imageUrl);
    }
    if (body.verticalImageUrl !== undefined) {
      updates.vertical_image_url = body.verticalImageUrl;
    }
    if (body.ctaText !== undefined) updates.cta_text = body.ctaText;
    if (body.targetUrl !== undefined) updates.target_url = body.targetUrl;

    const { error } = await supabase
      .from("advertisements")
      .update(updates)
      .eq("id", body.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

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
