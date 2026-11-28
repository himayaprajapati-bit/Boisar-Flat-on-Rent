import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin-api";
import { invalidateMarketplaceCache } from "@/lib/data/cache";

const createCategorySchema = z.object({
  name: z.string().min(2).max(100),
  segment: z.enum(["residential", "commercial"]),
  description: z.string().max(300).optional(),
  sortOrder: z.number().int().min(0).default(100),
});

const patchCategorySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2).max(100).optional(),
  segment: z.enum(["residential", "commercial"]).optional(),
  description: z.string().max(300).optional(),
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
  const parsed = createCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { data: created, error } = await auth.supabase
    .from("property_categories")
    .insert({
      name: d.name.trim(),
      slug: toSlug(d.name),
      segment: d.segment,
      description: d.description || null,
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
    action: "category_created",
    resource_type: "property_category",
    resource_id: created.id,
    details: { name: created.name, segment: created.segment },
  });

  invalidateMarketplaceCache("taxonomies");
  return NextResponse.json({ ok: true, category: created });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = patchCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category update." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const updateFields: Record<string, unknown> = { updated_by: auth.user.id };
  if (d.name !== undefined) updateFields.name = d.name.trim();
  if (d.segment !== undefined) updateFields.segment = d.segment;
  if (d.description !== undefined) updateFields.description = d.description;
  if (d.isActive !== undefined) updateFields.is_active = d.isActive;
  if (d.sortOrder !== undefined) updateFields.sort_order = d.sortOrder;

  const { data: updated, error } = await auth.supabase
    .from("property_categories")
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
    action: "category_updated",
    resource_type: "property_category",
    resource_id: d.id,
    details: updateFields,
  });

  invalidateMarketplaceCache("taxonomies");
  return NextResponse.json({ ok: true, category: updated });
}
