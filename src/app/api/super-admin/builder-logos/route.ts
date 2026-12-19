import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";
import { loadAllBuilderLogos } from "@/lib/data/builder-logos";
import { getLocalDb, persistLocalDb } from "@/lib/local-db/store";

const addLogoSchema = z.object({
  name: z.string().min(2).max(90),
  tagline: z.string().max(120).optional().default("Verified Builder Partner"),
  region: z.string().max(90).optional().default("Pan-India"),
  imageUrl: z.string().min(1),
});

const patchLogoSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("enable"), id: z.string().min(1) }),
  z.object({ action: z.literal("disable"), id: z.string().min(1) }),
  z.object({ action: z.literal("hold"), id: z.string().min(1) }),
  z.object({ action: z.literal("resume"), id: z.string().min(1) }),
  z.object({
    action: z.literal("edit"),
    id: z.string().min(1),
    name: z.string().min(2).max(90).optional(),
    tagline: z.string().max(120).optional(),
    region: z.string().max(90).optional(),
    imageUrl: z.string().min(1).optional(),
  }),
]);

export async function GET() {
  const auth = await requireStaffRolesApi(["super_admin", "regional_admin", "admin"]);
  if (auth.error || !auth.user) return auth.error!;

  const logos = await loadAllBuilderLogos();
  return NextResponse.json({ logos });
}

export async function POST(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin"]);
  if (auth.error || !auth.user) return auth.error!;

  try {
    const body = addLogoSchema.parse(await request.json());
    const db = getLocalDb();
    const now = new Date().toISOString();
    const id = randomUUID();

    db.builder_logos.push({
      id,
      name: body.name.trim(),
      tagline: body.tagline.trim(),
      region: body.region.trim(),
      image_url: body.imageUrl.trim(),
      is_enabled: true,
      is_held: false,
      sort_order: db.builder_logos.length + 1,
      created_at: now,
      updated_at: now,
    });

    db.audit_logs.unshift({
      id: randomUUID(),
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: "builder_logo_added",
      resource_type: "builder_logos",
      resource_id: id,
      metadata: { name: body.name },
      created_at: now,
    });
    persistLocalDb();

    const logos = await loadAllBuilderLogos();
    return NextResponse.json({ logos }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || "Invalid builder logo details." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Failed to add builder logo." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin"]);
  if (auth.error || !auth.user) return auth.error!;

  try {
    const body = patchLogoSchema.parse(await request.json());
    const db = getLocalDb();
    const row = db.builder_logos.find((b) => String(b.id) === body.id);
    if (!row) {
      return NextResponse.json({ error: "Builder logo not found." }, { status: 404 });
    }
    const now = new Date().toISOString();

    if (body.action === "enable") row.is_enabled = true;
    else if (body.action === "disable") row.is_enabled = false;
    else if (body.action === "hold") row.is_held = true;
    else if (body.action === "resume") row.is_held = false;
    else {
      if (body.name !== undefined) row.name = body.name.trim();
      if (body.tagline !== undefined) row.tagline = body.tagline.trim();
      if (body.region !== undefined) row.region = body.region.trim();
      if (body.imageUrl !== undefined) row.image_url = body.imageUrl.trim();
    }
    row.updated_at = now;

    db.audit_logs.unshift({
      id: randomUUID(),
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: `builder_logo_${body.action}`,
      resource_type: "builder_logos",
      resource_id: body.id,
      metadata: { name: row.name },
      created_at: now,
    });
    persistLocalDb();

    const logos = await loadAllBuilderLogos();
    return NextResponse.json({ logos });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || "Invalid update request." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Failed to update builder logo." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin"]);
  if (auth.error || !auth.user) return auth.error!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing builder logo id." }, { status: 400 });
  }

  const db = getLocalDb();
  const idx = db.builder_logos.findIndex((b) => String(b.id) === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Builder logo not found." }, { status: 404 });
  }

  const removed = db.builder_logos[idx];
  db.builder_logos.splice(idx, 1);
  db.audit_logs.unshift({
    id: randomUUID(),
    actor_user_id: auth.user.id,
    actor_role: auth.role,
    action: "builder_logo_removed",
    resource_type: "builder_logos",
    resource_id: id,
    metadata: { name: removed?.name },
    created_at: new Date().toISOString(),
  });
  persistLocalDb();

  const logos = await loadAllBuilderLogos();
  return NextResponse.json({ logos });
}
