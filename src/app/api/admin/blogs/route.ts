import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin-api";
import { invalidateMarketplaceCache } from "@/lib/data/cache";

const createBlogSchema = z.object({
  title: z.string().min(5).max(200),
  slug: z.string().min(3).max(200),
  category: z.string().min(2).max(80),
  excerpt: z.string().min(10).max(500),
  seoTitle: z.string().max(200).optional(),
  metaDescription: z.string().max(320).optional(),
  featuredImageUrl: z.string().optional(),
  tags: z.array(z.string()).default([]),
  contentBody: z.string().min(20),
  isPublished: z.boolean().default(false),
});

const patchBlogSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(5).max(200).optional(),
  category: z.string().min(2).max(80).optional(),
  excerpt: z.string().min(10).max(500).optional(),
  isPublished: z.boolean().optional(),
  softDelete: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase) return auth.error!;

  const { data, error } = await auth.supabase
    .from("blog_posts")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true, posts: data });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = createBlogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid blog post data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const cleanSlug = d.slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const { data: created, error } = await auth.supabase
    .from("blog_posts")
    .insert({
      slug: cleanSlug,
      title: d.title,
      seo_title: d.seoTitle || `${d.title} | Flat on Rent`,
      meta_description: d.metaDescription || d.excerpt,
      excerpt: d.excerpt,
      category: d.category,
      featured_image_url: d.featuredImageUrl || "/images/prop-2bhk-family.jpg",
      tags: d.tags,
      content_sections: [
        {
          heading: d.title,
          paragraphs: d.contentBody.split("\n\n").filter(Boolean),
        },
      ],
      is_published: d.isPublished,
      published_at: d.isPublished ? new Date().toISOString() : null,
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
    action: "blog_post_created",
    resource_type: "blog_post",
    resource_id: created.id,
    details: { slug: created.slug, is_published: created.is_published },
  });

  invalidateMarketplaceCache("published_blogs");
  return NextResponse.json({ ok: true, post: created });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = patchBlogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid blog update." }, { status: 400 });
  }

  const d = parsed.data;
  const updateFields: Record<string, unknown> = { updated_by: auth.user.id };
  if (d.title !== undefined) updateFields.title = d.title;
  if (d.category !== undefined) updateFields.category = d.category;
  if (d.excerpt !== undefined) updateFields.excerpt = d.excerpt;
  if (d.isPublished !== undefined) {
    updateFields.is_published = d.isPublished;
    updateFields.published_at = d.isPublished ? new Date().toISOString() : null;
  }
  if (d.softDelete) {
    updateFields.deleted_at = new Date().toISOString();
    updateFields.is_published = false;
  }

  const { data: updated, error } = await auth.supabase
    .from("blog_posts")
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
    action: d.softDelete ? "blog_post_deleted" : "blog_post_updated",
    resource_type: "blog_post",
    resource_id: d.id,
    details: updateFields,
  });

  invalidateMarketplaceCache("published_blogs");
  return NextResponse.json({ ok: true, post: updated });
}
