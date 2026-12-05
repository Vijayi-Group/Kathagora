"use server";

import { and, eq, like, ne, or } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { CACHE_TAG } from "@/lib/data/public";
import { getDb } from "@/lib/db";
import { stories } from "@/lib/db/schema";
import { sanitizeStoryHtml } from "@/lib/sanitize";
import type { ActionResult, SavedStory, StoryStatus } from "@/lib/types";
import { readingMinutes, slugify } from "@/lib/utils";

const imageUrl = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (v) => /^https?:\/\//i.test(v) || v.startsWith("/uploads/"),
    "Cover image must be an uploaded image or an http(s) URL",
  );

const storyInput = z.object({
  id: z.uuid().nullable(),
  title: z.string().trim().min(1, "Give your story a title").max(200),
  slug: z.string().trim().max(100),
  excerpt: z.string().trim().max(600),
  content: z.string().max(3_000_000),
  coverImage: imageUrl.nullable(),
  coverAlt: z.string().trim().max(300),
  categoryId: z.uuid().nullable(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20),
  authorName: z.string().trim().max(120),
  workTitle: z.string().trim().max(200),
  workCreator: z.string().trim().max(200),
  workYear: z.string().trim().max(20),
  rating: z.number().int().min(1).max(5).nullable(),
  status: z.enum(["draft", "published"]),
  featured: z.boolean(),
});

export type StoryInput = z.input<typeof storyInput>;

async function uniqueSlug(base: string, excludeId: string | null) {
  const db = await getDb();
  const root = base || "story";
  const rows = await db
    .select({ slug: stories.slug })
    .from(stories)
    .where(
      and(
        or(eq(stories.slug, root), like(stories.slug, `${root}-%`)),
        excludeId ? ne(stories.id, excludeId) : undefined,
      ),
    );
  const taken = new Set(rows.map((r) => r.slug));
  if (!taken.has(root)) return root;
  let n = 2;
  while (taken.has(`${root}-${n}`)) n++;
  return `${root}-${n}`;
}

function fail(error: unknown): { ok: false; error: string } {
  if (error instanceof z.ZodError) {
    return { ok: false, error: error.issues[0]?.message ?? "Invalid story" };
  }
  console.error(error);
  return { ok: false, error: "Something went wrong while saving. Please try again." };
}

export async function saveStory(
  raw: StoryInput,
): Promise<ActionResult<SavedStory>> {
  await requireAdmin();
  try {
    const input = storyInput.parse(raw);
    const db = await getDb();

    const existing = input.id
      ? (
          await db
            .select({ publishedAt: stories.publishedAt })
            .from(stories)
            .where(eq(stories.id, input.id))
            .limit(1)
        )[0]
      : undefined;
    if (input.id && !existing) {
      return { ok: false, error: "This story no longer exists." };
    }

    const now = new Date();
    const content = sanitizeStoryHtml(input.content);
    const slug = await uniqueSlug(
      slugify(input.slug || input.title),
      input.id,
    );
    const publishedAt =
      input.status === "published" ? (existing?.publishedAt ?? now) : (existing?.publishedAt ?? null);

    const values = {
      title: input.title,
      slug,
      excerpt: input.excerpt,
      content,
      coverImage: input.coverImage || null,
      coverAlt: input.coverAlt,
      categoryId: input.categoryId,
      tags: Array.from(new Set(input.tags.map((t) => t.toLowerCase()))),
      authorName: input.authorName || siteConfig.defaultAuthor,
      workTitle: input.workTitle,
      workCreator: input.workCreator,
      workYear: input.workYear,
      rating: input.rating,
      status: input.status,
      featured: input.featured,
      readingMinutes: readingMinutes(content),
      publishedAt,
      updatedAt: now,
    };

    const [saved] = input.id
      ? await db
          .update(stories)
          .set(values)
          .where(eq(stories.id, input.id))
          .returning({ id: stories.id })
      : await db.insert(stories).values(values).returning({ id: stories.id });

    updateTag(CACHE_TAG);

    return {
      ok: true,
      data: {
        id: saved.id,
        slug,
        status: input.status,
        publishedAt: publishedAt ? new Date(publishedAt).toISOString() : null,
        updatedAt: now.toISOString(),
      },
    };
  } catch (error) {
    return fail(error);
  }
}

const idSchema = z.uuid();

export async function deleteStory(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    const db = await getDb();
    await db.delete(stories).where(eq(stories.id, idSchema.parse(id)));
    updateTag(CACHE_TAG);
    return { ok: true, data: null };
  } catch (error) {
    return fail(error);
  }
}

export async function setStoryStatus(
  id: string,
  status: StoryStatus,
): Promise<ActionResult<{ publishedAt: string | null }>> {
  await requireAdmin();
  try {
    const db = await getDb();
    const storyId = idSchema.parse(id);
    const next = z.enum(["draft", "published"]).parse(status);
    const [row] = await db
      .select({ publishedAt: stories.publishedAt })
      .from(stories)
      .where(eq(stories.id, storyId))
      .limit(1);
    if (!row) return { ok: false, error: "This story no longer exists." };
    const publishedAt =
      next === "published" ? (row.publishedAt ?? new Date()) : row.publishedAt;
    await db
      .update(stories)
      .set({ status: next, publishedAt, updatedAt: new Date() })
      .where(eq(stories.id, storyId));
    updateTag(CACHE_TAG);
    return {
      ok: true,
      data: { publishedAt: publishedAt ? new Date(publishedAt).toISOString() : null },
    };
  } catch (error) {
    return fail(error);
  }
}

export async function setStoryFeatured(
  id: string,
  featured: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  try {
    const db = await getDb();
    await db
      .update(stories)
      .set({ featured: z.boolean().parse(featured), updatedAt: new Date() })
      .where(eq(stories.id, idSchema.parse(id)));
    updateTag(CACHE_TAG);
    return { ok: true, data: null };
  } catch (error) {
    return fail(error);
  }
}
