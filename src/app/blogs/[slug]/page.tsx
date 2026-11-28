import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Tag, User } from "lucide-react";
import { loadBlogBySlug, loadPublishedBlogs } from "@/lib/data/marketplace";
import { formatDateIN } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { post } = await loadBlogBySlug(slug);
  if (!post) return { title: "Blog Post Not Found" };
  return {
    title: post.seoTitle,
    description: post.metaDescription,
    openGraph: {
      title: post.seoTitle,
      description: post.metaDescription,
      type: "article",
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ post }, { posts: allPosts }] = await Promise.all([
    loadBlogBySlug(slug),
    loadPublishedBlogs(),
  ]);
  if (!post) notFound();

  const related = allPosts.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <article className="bg-[#F7F9FC] pb-16">
      <div className="bg-[#10243E] text-white py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#D6A84F] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Blogs</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span className="px-3 py-1 rounded-full bg-[#2563EB] text-white font-semibold">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {formatDateIN(post.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {post.readTime}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
            {post.title}
          </h1>

          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300 pt-1">
            <User className="w-4 h-4 text-[#D6A84F]" />
            <span>
              {post.author.name} · {post.author.role}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="card-surface overflow-hidden">
          <div className="aspect-[16/9] bg-slate-100">
            <img
              src={post.featuredImage}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10 space-y-8">
            <p className="text-base sm:text-lg text-[#10243E] font-medium leading-relaxed border-l-4 border-[#2563EB] pl-4">
              {post.excerpt}
            </p>

            {post.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h2 className="text-xl font-bold text-[#10243E]">{sec.heading}</h2>
                {sec.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-sm sm:text-base text-[#5B6B82] leading-relaxed"
                  >
                    {p}
                  </p>
                ))}
                {sec.bullets && (
                  <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#5B6B82]">
                    {sec.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <div className="pt-6 border-t border-[#EDF2F7] flex flex-wrap items-center gap-2">
              <Tag className="w-4 h-4 text-[#5B6B82]" />
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-[#F7F9FC] border border-[#E6ECF5] text-xs font-medium text-[#10243E]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Related Posts */}
        <div className="mt-12 space-y-5">
          <h2 className="text-xl font-bold text-[#10243E]">Related Guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/blogs/${item.slug}`}
                className="card-surface card-surface-hover p-4 space-y-2"
              >
                <span className="text-[11px] font-semibold text-[#2563EB]">
                  {item.category}
                </span>
                <h3 className="text-sm font-bold text-[#10243E] line-clamp-2">
                  {item.title}
                </h3>
                <span className="block text-xs text-[#5B6B82]">{item.readTime}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
