"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import { formatDateIN } from "@/lib/utils";

export interface AdminBlogRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  isPublished: boolean;
  publishedAt: string | null;
}

export function AdminBlogWorkspace({ posts }: { posts: AdminBlogRow[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Tenant Guide");
  const [excerpt, setExcerpt] = useState("");
  const [contentBody, setContentBody] = useState("");
  const [publishNow, setPublishNow] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function createPost(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/blogs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        slug: slug || title,
        category,
        excerpt,
        contentBody,
        isPublished: publishNow,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg(json.error || "Could not create blog post.");
      return;
    }
    setTitle("");
    setSlug("");
    setExcerpt("");
    setContentBody("");
    setMsg(`Blog post "${json.post.title}" saved.`);
    router.refresh();
  }

  async function togglePublish(id: string, nextPublished: boolean) {
    const res = await fetch("/api/admin/blogs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isPublished: nextPublished }),
    });
    if (res.ok) router.refresh();
  }

  async function softDelete(id: string) {
    const res = await fetch("/api/admin/blogs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, softDelete: true }),
    });
    if (res.ok) router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={createPost} className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
          <Plus className="w-5 h-5 text-[#2563EB]" />
          Create Blog Draft or Published Article
        </h2>
        {msg && (
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#10243E]">
            {msg}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Blog title"
            required
            className="sm:col-span-2 h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
          />
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category"
            required
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="URL slug (optional, auto-generated from title)"
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
          />
          <input
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Short SEO excerpt"
            required
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
          />
        </div>
        <textarea
          value={contentBody}
          onChange={(e) => setContentBody(e.target.value)}
          rows={4}
          placeholder="Article paragraphs (separate paragraphs with a blank line)..."
          required
          className="w-full p-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] text-sm outline-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#10243E] cursor-pointer">
            <input
              type="checkbox"
              checked={publishNow}
              onChange={(e) => setPublishNow(e.target.checked)}
              className="w-4 h-4 accent-[#2563EB]"
            />
            <span>Publish immediately</span>
          </label>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            Save Article
          </button>
        </div>
      </form>

      <div className="card-surface p-6 space-y-3">
        <h2 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#2563EB]" />
          Manage Blog Posts ({posts.length})
        </h2>
        {posts.length === 0 ? (
          <div className="p-6 text-center bg-[#F7F9FC] rounded-xl text-sm text-[#5B6B82]">
            No database blog posts found yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {posts.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-[#2563EB]">
                    {p.category} · {p.publishedAt ? formatDateIN(p.publishedAt) : "Draft"}
                  </div>
                  <div className="text-sm font-bold text-[#10243E]">{p.title}</div>
                  <div className="text-xs font-mono text-[#5B6B82]">/blogs/{p.slug}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => togglePublish(p.id, !p.isPublished)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      p.isPublished
                        ? "bg-amber-100 text-amber-900"
                        : "bg-[#16A36A] text-white"
                    }`}
                  >
                    {p.isPublished ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => softDelete(p.id)}
                    className="p-1.5 rounded-lg border border-[#DCE5F2] text-red-600 cursor-pointer"
                    aria-label="Delete post"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
