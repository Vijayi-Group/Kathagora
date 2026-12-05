import "server-only";

import { and, desc, eq, ilike, ne, or, sql, type SQL } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/lib/db";
import { categories, stories } from "@/lib/db/schema";
import type {
  CategorySummary,
  StoryCardData,
  StoryDetailData,
} from "@/lib/types";

export const CACHE_TAG = "kathagora-content";

const cardSelection = {
  id: stories.id,
  title: stories.title,
  slug: stories.slug,
  excerpt: stories.excerpt,
  coverImage: stories.coverImage,
  coverAlt: stories.coverAlt,
  tags: stories.tags,
  authorName: stories.authorName,
  workTitle: stories.workTitle,
  workCreator: stories.workCreator,
  workYear: stories.workYear,
  rating: stories.rating,
  featured: stories.featured,
  readingMinutes: stories.readingMinutes,
  publishedAt: stories.publishedAt,
  categoryName: categories.name,
  categorySlug: categories.slug,
  categoryColor: categories.color,
};

type CardRow = {
  [K in keyof typeof cardSelection]: (typeof cardSelection)[K]["_"]["data"] | null;
};

function toCard(row: CardRow): StoryCardData {
  return {
    id: row.id!,
    title: row.title!,
    slug: row.slug!,
    excerpt: row.excerpt ?? "",
    coverImage: row.coverImage,
    coverAlt: row.coverAlt ?? "",
    tags: row.tags ?? [],
    authorName: row.authorName ?? "",
    workTitle: row.workTitle ?? "",
    workCreator: row.workCreator ?? "",
    workYear: row.workYear ?? "",
    rating: row.rating,
    featured: row.featured ?? false,
    readingMinutes: row.readingMinutes ?? 1,
    publishedAt: row.publishedAt ? new Date(row.publishedAt).toISOString() : null,
    category:
      row.categorySlug && row.categoryName
        ? {
            name: row.categoryName,
            slug: row.categorySlug,
            color: row.categoryColor ?? "#e5b469",
          }
        : null,
  };
}

const isPublished = eq(stories.status, "published");

async function selectCards(where: SQL | undefined, limit = 500) {
  const db = await getDb();
  const rows = await db
    .select(cardSelection)
    .from(stories)
    .leftJoin(categories, eq(stories.categoryId, categories.id))
    .where(where ? and(isPublished, where) : isPublished)
    .orderBy(desc(stories.publishedAt), desc(stories.createdAt))
    .limit(limit);
  return rows.map(toCard);
}

function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

// ─── Cached reads (part of the prerendered shell, refreshed on publish) ──────

export async function getLatestStories(limit = 13): Promise<StoryCardData[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CACHE_TAG);
  return selectCards(undefined, limit);
}

export async function getFeaturedStories(limit = 4): Promise<StoryCardData[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CACHE_TAG);
  return selectCards(eq(stories.featured, true), limit);
}

export async function findStories(
  query: string,
  categorySlug: string,
): Promise<StoryCardData[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAG);
  const filters: SQL[] = [];
  const q = query.trim().slice(0, 100);
  if (q) {
    const pattern = `%${escapeLike(q)}%`;
    filters.push(
      or(
        ilike(stories.title, pattern),
        ilike(stories.excerpt, pattern),
        ilike(stories.workTitle, pattern),
        ilike(stories.workCreator, pattern),
        ilike(stories.authorName, pattern),
        sql`array_to_string(${stories.tags}, ' ') ilike ${pattern}`,
      )!,
    );
  }
  if (categorySlug) filters.push(eq(categories.slug, categorySlug));
  return selectCards(filters.length ? and(...filters) : undefined);
}

export async function getStoryBySlug(
  slug: string,
): Promise<StoryDetailData | null> {
  "use cache";
  cacheLife("days");
  cacheTag(CACHE_TAG);
  const db = await getDb();
  const [row] = await db
    .select({
      ...cardSelection,
      content: stories.content,
      updatedAt: stories.updatedAt,
    })
    .from(stories)
    .leftJoin(categories, eq(stories.categoryId, categories.id))
    .where(and(isPublished, eq(stories.slug, slug)))
    .limit(1);
  if (!row) return null;
  return {
    ...toCard(row),
    content: row.content,
    updatedAt: new Date(row.updatedAt).toISOString(),
  };
}

export async function getRelatedStories(
  storyId: string,
  categorySlug: string | null,
  limit = 3,
): Promise<StoryCardData[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CACHE_TAG);
  const others = ne(stories.id, storyId);
  const sameCategory = categorySlug
    ? await selectCards(and(others, eq(categories.slug, categorySlug)), limit)
    : [];
  if (sameCategory.length >= limit) return sameCategory;
  const fill = await selectCards(others, limit + sameCategory.length);
  const seen = new Set(sameCategory.map((s) => s.id));
  return [...sameCategory, ...fill.filter((s) => !seen.has(s.id))].slice(0, limit);
}

export async function getCategories(): Promise<CategorySummary[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CACHE_TAG);
  const db = await getDb();
  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      color: categories.color,
      description: categories.description,
      storyCount: sql<number>`count(${stories.id}) filter (where ${stories.status} = 'published')`.mapWith(Number),
    })
    .from(categories)
    .leftJoin(stories, eq(stories.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(categories.sortOrder, categories.name);
  return rows;
}

export async function getCategoryBySlug(
  slug: string,
): Promise<CategorySummary | null> {
  "use cache";
  cacheLife("days");
  cacheTag(CACHE_TAG);
  const all = await getCategories();
  return all.find((c) => c.slug === slug) ?? null;
}

export async function getAllPublishedSlugs(): Promise<
  { slug: string; updatedAt: string }[]
> {
  "use cache";
  cacheLife("days");
  cacheTag(CACHE_TAG);
  const db = await getDb();
  const rows = await db
    .select({ slug: stories.slug, updatedAt: stories.updatedAt })
    .from(stories)
    .where(isPublished)
    .orderBy(desc(stories.publishedAt));
  return rows.map((r) => ({
    slug: r.slug,
    updatedAt: new Date(r.updatedAt).toISOString(),
  }));
}
