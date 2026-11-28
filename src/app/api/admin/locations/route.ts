import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin-api";
import { invalidateMarketplaceCache } from "@/lib/data/cache";

const createLocationSchema = z.object({
  name: z.string().min(2).max(100),
  level: z.enum(["state", "city", "locality"]),
  parentId: z.string().uuid().nullable().optional(),
  tagline: z.string().max(300).optional(),
  sortOrder: z.number().int().min(0).default(100),
});

const patchLocationSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2).max(100).optional(),
  parentId: z.string().uuid().nullable().optional(),
  tagline: z.string().max(300).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

function toSlug(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = createLocationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid location payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.level !== "state" && !d.parentId) {
    return NextResponse.json(
      { error: "Cities and localities must specify a parent location." },
      { status: 400 }
    );
  }

  let slug = toSlug(d.name);
  if (d.parentId) {
    const { data: parent } = await auth.supabase
      .from("locations")
      .select("slug")
      .eq("id", d.parentId)
      .maybeSingle();
    if (parent?.slug && d.level === "locality") {
      slug = `${parent.slug}-${slug}`;
    }
  }

  const { data: created, error } = await auth.supabase
    .from("locations")
    .insert({
      name: d.name.trim(),
      slug,
      level: d.level,
      parent_id: d.parentId || null,
      tagline: d.tagline || null,
      sort_order: d.sortOrder,
      is_active: true,
      created_by: auth.user.id,
      updated_by: auth.user.id,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "location_created",
    resource_type: "location",
    resource_id: created.id,
    details: { name: created.name, level: created.level },
  });

  invalidateMarketplaceCache("taxonomies");
  return NextResponse.json({ ok: true, location: created });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = patchLocationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const updateFields: Record<string, unknown> = { updated_by: auth.user.id };
  if (d.name !== undefined) updateFields.name = d.name.trim();
  if (d.parentId !== undefined) updateFields.parent_id = d.parentId;
  if (d.tagline !== undefined) updateFields.tagline = d.tagline;
  if (d.isActive !== undefined) updateFields.is_active = d.isActive;
  if (d.sortOrder !== undefined) updateFields.sort_order = d.sortOrder;

  const { data: updated, error } = await auth.supabase
    .from("locations")
    .update(updateFields)
    .eq("id", d.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "location_updated",
    resource_type: "location",
    resource_id: d.id,
    details: updateFields,
  });

  invalidateMarketplaceCache("taxonomies");
  return NextResponse.json({ ok: true, location: updated });
}
