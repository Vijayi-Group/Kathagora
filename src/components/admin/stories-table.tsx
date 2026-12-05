"use client";

import { AnimatePresence, motion } from "motion/react";
import { Eye, EyeOff, MoreHorizontal, Pencil, Search, Star, Trash2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { StatusBadge } from "@/components/admin/status-badge";
import { buttonClasses } from "@/components/ui/button";
import { CoverFallback, CoverImage } from "@/components/ui/cover-image";
import { deleteStory, setStoryFeatured, setStoryStatus } from "@/lib/actions/stories";
import type { AdminStoryRow } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

type Filter = "all" | "published" | "draft" | "featured";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "featured", label: "Featured" },
];

function RowMenu({
  story,
  onToggleStatus,
  onDelete,
}: {
  story: AdminStoryRow;
  onToggleStatus: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        aria-label="More actions"
        onClick={() => setOpen((v) => !v)}
        className="grid size-9 place-items-center rounded-xl text-muted transition-colors hover:bg-surface hover:text-ink"
      >
        <MoreHorizontal className="size-4" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -6 }}
              transition={{ duration: 0.18 }}
              className="absolute top-full right-0 z-30 mt-1 w-52 origin-top-right overflow-hidden rounded-2xl border border-line-strong bg-elevated p-1.5 shadow-2xl"
            >
              <Link href={`/admin/stories/${story.id}`} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-surface hover:text-ink">
                <Pencil className="size-4" /> Edit
              </Link>
              <a
                href={story.status === "published" ? `/stories/${story.slug}` : `/admin/preview/${story.id}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-surface hover:text-ink"
              >
                <ExternalLink className="size-4" /> {story.status === "published" ? "View live" : "Preview"}
              </a>
              <button
                type="button"
                onClick={() => { setOpen(false); onToggleStatus(); }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-surface hover:text-ink"
              >
                {story.status === "published" ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                {story.status === "published" ? "Unpublish" : "Publish now"}
              </button>
              <div className="my-1 h-px bg-line" />
              <button
                type="button"
                onClick={() => { setOpen(false); onDelete(); }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-danger hover:bg-danger/10"
              >
                <Trash2 className="size-4" /> Delete
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export function StoriesTable({ initial }: { initial: AdminStoryRow[] }) {
  const [rows, setRows] = useState(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [pendingDelete, setPendingDelete] = useState<AdminStoryRow | null>(null);
  const [deleting, startDelete] = useTransition();
  const [, startTransition] = useTransition();

  const counts = useMemo(
    () => ({
      all: rows.length,
      published: rows.filter((r) => r.status === "published").length,
      draft: rows.filter((r) => r.status === "draft").length,
      featured: rows.filter((r) => r.featured).length,
    }),
    [rows],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "published" && r.status !== "published") return false;
      if (filter === "draft" && r.status !== "draft") return false;
      if (filter === "featured" && !r.featured) return false;
      if (!q) return true;
      return r.title.toLowerCase().includes(q) || r.category?.name.toLowerCase().includes(q);
    });
  }, [rows, filter, query]);

  function patch(id: string, update: Partial<AdminStoryRow>) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...update } : r)));
  }

  function toggleFeatured(story: AdminStoryRow) {
    const next = !story.featured;
    patch(story.id, { featured: next });
    startTransition(async () => {
      const res = await setStoryFeatured(story.id, next);
      if (!res.ok) {
        patch(story.id, { featured: !next });
        toast.error(res.error);
      } else {
        toast.success(next ? "Added to featured stories" : "Removed from featured");
      }
    });
  }

  function toggleStatus(story: AdminStoryRow) {
    const next = story.status === "published" ? "draft" : "published";
    patch(story.id, { status: next });
    startTransition(async () => {
      const res = await setStoryStatus(story.id, next);
      if (!res.ok) {
        patch(story.id, { status: story.status });
        toast.error(res.error);
      } else {
        patch(story.id, { publishedAt: res.data.publishedAt });
        toast.success(next === "published" ? "Story published — the curtain is up!" : "Moved back to drafts");
      }
    });
  }

  function confirmDelete() {
    const story = pendingDelete;
    if (!story) return;
    startDelete(async () => {
      const res = await deleteStory(story.id);
      if (res.ok) {
        setRows((prev) => prev.filter((r) => r.id !== story.id));
        toast.success(`“${story.title}” was deleted`);
        setPendingDelete(null);
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-2xl border border-line bg-elevated/60 p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={cn(
                "relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                filter === f.value ? "text-ink" : "text-muted hover:text-ink",
              )}
            >
              {filter === f.value && (
                <motion.span layoutId="story-filter" className="absolute inset-0 -z-10 rounded-xl bg-surface-strong" transition={{ type: "spring", stiffness: 500, damping: 38 }} />
              )}
              {f.label}
              <span className={cn("rounded-full px-1.5 text-[0.7rem] tabular-nums", filter === f.value ? "bg-accent text-accent-ink" : "bg-surface text-muted")}>
                {counts[f.value]}
              </span>
            </button>
          ))}
        </div>
        <label className="group relative block w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted group-focus-within:text-accent" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stories…"
            className="h-11 w-full rounded-2xl border border-line bg-elevated/60 pr-4 pl-10 text-sm text-ink outline-none placeholder:text-muted/70 transition-all focus:border-accent focus:ring-4 focus:ring-accent-soft"
          />
        </label>
      </div>

      <div className="overflow-hidden rounded-3xl border border-line bg-elevated/40">
        <div className="hidden grid-cols-[1fr_140px_120px_110px_88px] gap-4 border-b border-line px-5 py-3 text-[0.7rem] font-semibold tracking-[0.14em] text-muted uppercase md:grid">
          <span>Story</span>
          <span>Category</span>
          <span>Status</span>
          <span>Updated</span>
          <span className="text-right">Actions</span>
        </div>
        <motion.ul layout className="divide-y divide-line">
          <AnimatePresence initial={false}>
            {visible.map((story, i) => (
              <motion.li
                key={story.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 10) * 0.03 } }}
                exit={{ opacity: 0, x: -30, transition: { duration: 0.25 } }}
                className="group grid grid-cols-[1fr_auto] items-center gap-4 px-5 py-3.5 transition-colors hover:bg-surface/40 md:grid-cols-[1fr_140px_120px_110px_88px]"
              >
                <Link href={`/admin/stories/${story.id}`} className="flex min-w-0 items-center gap-4">
                  <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-surface">
                    {story.coverImage ? (
                      <CoverImage src={story.coverImage} alt="" sizes="64px" className="transition-transform duration-500 group-hover:scale-110" />
                    ) : (
                      <CoverFallback title="" color={story.category?.color} className="p-0" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink transition-colors group-hover:text-accent">{story.title}</p>
                    <p className="truncate text-xs text-muted">/stories/{story.slug} · {story.readingMinutes} min</p>
                  </div>
                </Link>
                <span className="hidden truncate text-sm text-ink-soft md:block">
                  {story.category ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full" style={{ background: story.category.color }} />
                      {story.category.name}
                    </span>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </span>
                <span className="hidden md:block">
                  <StatusBadge status={story.status} />
                </span>
                <span className="hidden text-sm text-muted md:block">{formatDate(story.updatedAt, true)}</span>
                <div className="flex items-center justify-end gap-0.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.8 }}
                    aria-label={story.featured ? "Remove from featured" : "Feature this story"}
                    aria-pressed={story.featured}
                    onClick={() => toggleFeatured(story)}
                    className="grid size-9 place-items-center rounded-xl text-muted transition-colors hover:bg-surface hover:text-accent"
                  >
                    <Star className={cn("size-4 transition-all", story.featured && "fill-accent text-accent")} />
                  </motion.button>
                  <RowMenu story={story} onToggleStatus={() => toggleStatus(story)} onDelete={() => setPendingDelete(story)} />
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        {visible.length === 0 && (
          <div className="px-6 py-20 text-center">
            <p className="font-display text-2xl text-ink">{rows.length ? "Nothing matches" : "No stories yet"}</p>
            <p className="mt-2 text-sm text-muted">
              {rows.length ? "Try a different filter or search." : "Write your first story and it will appear here."}
            </p>
            {!rows.length && (
              <Link href="/admin/stories/new" className={buttonClasses({ className: "mt-6" })}>
                Write a story
              </Link>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this story?"
        description={
          <>
            “<span className="text-ink">{pendingDelete?.title}</span>” will be removed permanently. This can’t be undone.
          </>
        }
        confirmLabel="Delete story"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
}
