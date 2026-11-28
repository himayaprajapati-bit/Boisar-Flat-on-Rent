import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, User } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { loadPublishedBlogs } from "@/lib/data/marketplace";
import { formatDateIN } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rental Blogs & Guides",
  description:
    "Read expert Indian rental guides on finding flats, owner checklists, 11-month vs 36-month agreements, Boisar & Palghar localities, and furnishing choices.",
};

export default async function BlogsPage() {
  const { posts } = await loadPublishedBlogs();

  return (
    <div>
      <PageHeader
        eyebrow="Rental Knowledge Hub"
        title="Flat on Rent Blogs &amp; Guides"
        subtitle="Practical insights for tenants, homeowners, and commercial occupiers navigating the Indian rental market."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Blogs" }]}
      />

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blogs/${post.slug}`}
              className="card-surface card-surface-hover overflow-hidden flex flex-col group"
            >
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                <img
                  src={post.featuredImage}
                  alt={post.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[#5B6B82]">
                    <span className="font-semibold text-[#2563EB] bg-blue-50 px-2.5 py-0.5 rounded-full">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDateIN(post.publishedAt)}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#10243E] group-hover:text-[#2563EB] transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-sm text-[#5B6B82] leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EDF2F7] flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#5B6B82]">
                    <User className="w-3.5 h-3.5" />
                    {post.author.name}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB]">
                    Read <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
