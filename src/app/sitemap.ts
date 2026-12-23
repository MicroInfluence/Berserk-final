import type { MetadataRoute } from "next";
import { getNewsPosts } from "@/lib/data";

export const dynamic = "force-dynamic";

const BASE_URL = "https://www.berserkgeneration.com";

function safeDate(value?: string): Date {
  if (!value) return new Date();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${BASE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/roster`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/news`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/gallery`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/merch`, changeFrequency: "weekly", priority: 0.9 },
  ];

  const posts = await getNewsPosts(100);
  const articleRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${BASE_URL}/news/${post.slug}`,
    lastModified: safeDate(post.published_at),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...articleRoutes];
}
