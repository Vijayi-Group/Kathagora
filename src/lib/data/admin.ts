import "server-only";

import { desc, eq, sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { categories, stories } from "@/lib/db/schema";
import type {
  AdminStoryRow,
  CategorySummary,
  EditableStory,
  StoryDetailData,
} from "@/lib/types";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string) {
  return UUID_RE.test(value);
}

const iso = (d: Date | string | null) =>
  d ? new Date(d).toISOString() : null;

export async function listAdminStories(): Promise<AdminStoryRow[]> {
  await requireAdmin();
  const db = await getDb();
  const rows = await db
    .select({
      id: stories.id,
      title: stories.title,
      slug: stories.slug,
      status: stories.status,
      featured: stories.featured,
      coverImage: stories.coverImage,
      readingMinutes: stories.readingMinutes,
      updatedAt: stories.updatedAt,
      publishedAt: stories.publishedAt,
      categoryName: categories.name,
      categorySlug: categories.slug,
      categoryColor: categories.color,
    })
    .from(stories)
    .leftJoin(categories, eq(stories.categoryId, categories.id))
    .orderBy(desc(stories.updatedAt));

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    status: r.status,
    featured: r.featured,
    coverImage: r.coverImage,
    readingMinutes: r.readingMinutes,
    updatedAt: iso(r.updatedAt)!,
    publishedAt: iso(r.publishedAt),
    category:
      r.categoryName && r.categorySlug
        ? { name: r.categoryName, slug: r.categorySlug, color: r.categoryColor ?? "#e5b469" }
        : null,
  }));
}

export async function getEditableStory(
  id: string,
): Promise<EditableStory | null> {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const db = await getDb();
  const [row] = await db.select().from(stories).where(eq(stories.id, id)).limit(1);
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    coverImage: row.coverImage,
    coverAlt: row.coverAlt,
    categoryId: row.categoryId,
    tags: row.tags,
    authorName: row.authorName,
    workTitle: row.workTitle,
    workCreator: row.workCreator,
    workYear: row.workYear,
    rating: row.rating,
    status: row.status,
    featured: row.featured,
    publishedAt: iso(row.publishedAt),
    updatedAt: iso(row.updatedAt),
  };
}

/** A draft (or published story) rendered exactly as readers will see it. */
export async function getPreviewStory(id: string): Promise<StoryDetailData | null> {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const db = await getDb();
  const [row] = await db
    .select({
      story: stories,
      categoryName: categories.name,
      categorySlug: categories.slug,
      categoryColor: categories.color,
    })
    .from(stories)
    .leftJoin(categories, eq(stories.categoryId, categories.id))
    .where(eq(stories.id, id))
    .limit(1);
  if (!row) return null;
  const s = row.story;
  return {
    id: s.id,
    title: s.title,
    slug: s.slug,
    excerpt: s.excerpt,
    content: s.content,
    coverImage: s.coverImage,
    coverAlt: s.coverAlt,
    tags: s.tags,
    authorName: s.authorName,
    workTitle: s.workTitle,
    workCreator: s.workCreator,
    workYear: s.workYear,
    rating: s.rating,
    featured: s.featured,
    readingMinutes: s.readingMinutes,
    publishedAt: iso(s.publishedAt),
    updatedAt: iso(s.updatedAt)!,
    category:
      row.categoryName && row.categorySlug
        ? { name: row.categoryName, slug: row.categorySlug, color: row.categoryColor ?? "#e5b469" }
        : null,
  };
}

export async function listAdminCategories(): Promise<CategorySummary[]> {
  await requireAdmin();
  const db = await getDb();
  return db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      color: categories.color,
      description: categories.description,
      storyCount: sql<number>`count(${stories.id})`.mapWith(Number),
    })
    .from(categories)
    .leftJoin(stories, eq(stories.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(categories.sortOrder, categories.name);
}

export type DashboardData = {
  total: number;
  published: number;
  drafts: number;
  featured: number;
  totalReadingMinutes: number;
  categories: CategorySummary[];
  recent: AdminStoryRow[];
};

export async function getDashboardData(): Promise<DashboardData> {
  await requireAdmin();
  const [all, cats] = await Promise.all([
    listAdminStories(),
    listAdminCategories(),
  ]);
  return {
    total: all.length,
    published: all.filter((s) => s.status === "published").length,
    drafts: all.filter((s) => s.status === "draft").length,
    featured: all.filter((s) => s.featured).length,
    totalReadingMinutes: all
      .filter((s) => s.status === "published")
      .reduce((sum, s) => sum + s.readingMinutes, 0),
    categories: cats,
    recent: all.slice(0, 6),
  };
}
