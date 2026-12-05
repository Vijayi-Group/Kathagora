import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { siteConfig } from "@/config/site";
import { CACHE_TAG, getAllPublishedSlugs, getCategories } from "@/lib/data/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("days");
  cacheTag(CACHE_TAG);

  const [stories, categories] = await Promise.all([
    getAllPublishedSlugs(),
    getCategories(),
  ]);
  const base = siteConfig.url;

  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/stories`, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/about`, changeFrequency: "yearly", priority: 0.4 },
    ...categories.map((c) => ({
      url: `${base}/category/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...stories.map((s) => ({
      url: `${base}/stories/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
