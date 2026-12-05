"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { CACHE_TAG } from "@/lib/data/public";
import { getDb } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import type { ActionResult } from "@/lib/types";
import { slugify } from "@/lib/utils";

const categoryInput = z.object({
  id: z.uuid().nullable(),
  name: z.string().trim().min(1, "Name is required").max(60),
  slug: z.string().trim().max(60),
  description: z.string().trim().max(300),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-f]{6}$/i, "Pick a valid colour"),
});

export type CategoryInput = z.input<typeof categoryInput>;

function fail(error: unknown): { ok: false; error: string } {
  if (error instanceof z.ZodError) {
    return { ok: false, error: error.issues[0]?.message ?? "Invalid category" };
  }
  console.error(error);
  return { ok: false, error: "Something went wrong. Please try again." };
}

export async function saveCategory(
  raw: CategoryInput,
): Promise<ActionResult<{ id: string; slug: string }>> {
  await requireAdmin();
  try {
    const input = categoryInput.parse(raw);
    const slug = slugify(input.slug || input.name);
    if (!slug) return { ok: false, error: "Choose a name with letters or numbers." };
    const db = await getDb();

    const [clash] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(
        and(
          eq(categories.slug, slug),
          input.id ? ne(categories.id, input.id) : undefined,
        ),
      )
      .limit(1);
    if (clash) return { ok: false, error: `The URL “${slug}” is already used by another category.` };

    const values = {
      name: input.name,
      slug,
      description: input.description,
      color: input.color.toLowerCase(),
    };

    let id: string;
    if (input.id) {
      const [row] = await db
        .update(categories)
        .set(values)
        .where(eq(categories.id, input.id))
        .returning({ id: categories.id });
      if (!row) return { ok: false, error: "This category no longer exists." };
      id = row.id;
    } else {
      const [{ next }] = await db
        .select({ next: sql<number>`coalesce(max(${categories.sortOrder}), 0) + 1`.mapWith(Number) })
        .from(categories);
      const [row] = await db
        .insert(categories)
        .values({ ...values, sortOrder: next })
        .returning({ id: categories.id });
      id = row.id;
    }

    updateTag(CACHE_TAG);
    return { ok: true, data: { id, slug } };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    const db = await getDb();
    await db.delete(categories).where(eq(categories.id, z.uuid().parse(id)));
    updateTag(CACHE_TAG);
    return { ok: true, data: null };
  } catch (error) {
    return fail(error);
  }
}
