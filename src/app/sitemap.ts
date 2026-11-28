import type { MetadataRoute } from "next";
import {
  loadApprovedProperties,
  loadPublishedBlogs,
} from "@/lib/data/marketplace";
import { loadPlatformTaxonomies } from "@/lib/data/taxonomies";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const [propData, taxonomies, blogData] = await Promise.all([
    loadApprovedProperties(),
    loadPlatformTaxonomies(),
    loadPublishedBlogs(),
  ]);

  const staticRoutes = [
    "",
    "/properties",
    "/properties/residential",
    "/properties/commercial",
    "/categories",
    "/locations",
    "/brokerage-free-offers",
    "/how-it-works",
    "/about",
    "/contact",
    "/blogs",
    "/login",
    "/signup",
    "/forgot-password",
    "/verify-email",
    "/privacy-policy",
    "/terms-and-conditions",
    "/disclaimer",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const propertyRoutes = propData.properties.map((p) => ({
    url: `${baseUrl}/properties/${p.slug}`,
    lastModified: new Date(p.listedAt),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const categoryRoutes = taxonomies.categories.map((c) => ({
    url: `${baseUrl}/categories/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const locationRoutes = taxonomies.locations
    .filter((l) => l.level === "city")
    .map((l) => ({
      url: `${baseUrl}/locations/${l.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  const blogRoutes = blogData.posts.map((b) => ({
    url: `${baseUrl}/blogs/${b.slug}`,
    lastModified: new Date(b.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [
    ...staticRoutes,
    ...propertyRoutes,
    ...categoryRoutes,
    ...locationRoutes,
    ...blogRoutes,
  ];
}
