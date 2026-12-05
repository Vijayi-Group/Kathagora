"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/fields";
import { deleteCategory, saveCategory } from "@/lib/actions/categories";
import type { CategorySummary } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";

const SWATCHES = ["#e0644a", "#e8b76c", "#7fb89a", "#9d92e0", "#5fa8d3", "#d97aa6", "#c9a227", "#8d6e63"];

type Draft = { id: string | null; name: string; slug: string; description: string; color: string };

const emptyDraft = (): Draft => ({ id: null, name: "", slug: "", description: "", color: SWATCHES[0] });

function CategoryForm({
  draft,
  onCancel,
  onSaved,
}: {
  draft: Draft;
  onCancel: () => void;
  onSaved: (draft: Draft & { id: string }) => void;
}) {
  const [value, setValue] = useState(draft);
  const [slugTouched, setSlugTouched] = useState(Boolean(draft.id));
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveCategory(value);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(draft.id ? "Category updated" : "Category created");
      onSaved({ ...value, id: res.data.id, slug: res.data.slug });
    });
  }

  return (
    <motion.form
      onSubmit={submit}
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.35 }}
      className="overflow-hidden"
    >
      <div className="space-y-4 rounded-3xl border border-accent/40 bg-elevated p-5 shadow-soft">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            {(id) => (
              <Input
                id={id}
                autoFocus
                required
                maxLength={60}
                value={value.name}
                placeholder="e.g. Documentaries"
                onChange={(e) =>
                  setValue((v) => ({ ...v, name: e.target.value, slug: slugTouched ? v.slug : slugify(e.target.value) }))
                }
              />
            )}
          </Field>
          <Field label="URL" hint={`/category/${value.slug || "…"}`}>
            {(id) => (
              <Input
                id={id}
                maxLength={60}
                value={value.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setValue((v) => ({ ...v, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") }));
                }}
              />
            )}
          </Field>
        </div>
        <Field label="Description">
          {(id) => (
            <Textarea
              id={id}
              rows={2}
              maxLength={300}
              value={value.description}
              placeholder="One line that captures this world of stories."
              onChange={(e) => setValue((v) => ({ ...v, description: e.target.value }))}
            />
          )}
        </Field>
        <div>
          <p className="mb-2 text-[0.78rem] font-medium text-ink-soft">Colour</p>
          <div className="flex flex-wrap items-center gap-2">
            {SWATCHES.map((color) => (
              <motion.button
                key={color}
                type="button"
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setValue((v) => ({ ...v, color }))}
                aria-label={`Colour ${color}`}
                className={cn(
                  "grid size-8 place-items-center rounded-full ring-offset-2 ring-offset-elevated transition-shadow",
                  value.color.toLowerCase() === color && "ring-2 ring-ink",
                )}
                style={{ background: color }}
              >
                {value.color.toLowerCase() === color && <Check className="size-4 text-black/70" />}
              </motion.button>
            ))}
            <label className="relative grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full border border-dashed border-line-strong text-muted hover:text-ink" title="Custom colour">
              <Plus className="size-3.5" />
              <input
                type="color"
                value={value.color}
                onChange={(e) => setValue((v) => ({ ...v, color: e.target.value }))}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={pending}>
            <X className="size-4" /> Cancel
          </Button>
          <Button type="submit" size="sm" loading={pending}>
            {!pending && <Check className="size-4" />} {draft.id ? "Save changes" : "Create category"}
          </Button>
        </div>
      </div>
    </motion.form>
  );
}

export function CategoriesManager({ initial }: { initial: CategorySummary[] }) {
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CategorySummary | null>(null);
  const [deleting, startDelete] = useTransition();

  function onSaved(saved: Draft & { id: string }) {
    setItems((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      return exists
        ? prev.map((c) => (c.id === saved.id ? { ...c, ...saved } : c))
        : [...prev, { ...saved, storyCount: 0 }];
    });
    setEditing(null);
  }

  function confirmDelete() {
    const target = pendingDelete;
    if (!target) return;
    startDelete(async () => {
      const res = await deleteCategory(target.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setItems((prev) => prev.filter((c) => c.id !== target.id));
      toast.success(`“${target.name}” deleted`);
      setPendingDelete(null);
    });
  }

  return (
    <>
      <div className="mb-5 flex justify-end">
        <Button onClick={() => setEditing("new")} disabled={editing === "new"}>
          <Plus className="size-4" /> New category
        </Button>
      </div>

      <AnimatePresence>
        {editing === "new" && (
          <div className="mb-5">
            <CategoryForm draft={emptyDraft()} onCancel={() => setEditing(null)} onSaved={onSaved} />
          </div>
        )}
      </AnimatePresence>

      <motion.ul layout className="grid gap-4 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {items.map((category, i) => (
            <motion.li
              key={category.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04 } }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn(editing === category.id && "md:col-span-2")}
            >
              <AnimatePresence mode="wait" initial={false}>
                {editing === category.id ? (
                  <CategoryForm
                    key="form"
                    draft={{ id: category.id, name: category.name, slug: category.slug, description: category.description, color: category.color }}
                    onCancel={() => setEditing(null)}
                    onSaved={onSaved}
                  />
                ) : (
                  <motion.div
                    key="card"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="group relative h-full overflow-hidden rounded-3xl border border-line bg-elevated/60 p-6 transition-colors duration-300 hover:border-line-strong"
                  >
                    <div aria-hidden className="absolute inset-y-0 left-0 w-1 transition-all duration-500 group-hover:w-1.5" style={{ background: category.color }} />
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-display text-2xl text-ink">{category.name}</h3>
                        <p className="mt-0.5 text-xs text-muted">/category/{category.slug}</p>
                      </div>
                      <div className="flex gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
                        <a href={`/category/${category.slug}`} target="_blank" rel="noreferrer" aria-label="View" className="grid size-9 place-items-center rounded-xl text-muted hover:bg-surface hover:text-ink">
                          <ExternalLink className="size-4" />
                        </a>
                        <button type="button" onClick={() => setEditing(category.id)} aria-label="Edit" className="grid size-9 place-items-center rounded-xl text-muted hover:bg-surface hover:text-ink">
                          <Pencil className="size-4" />
                        </button>
                        <button type="button" onClick={() => setPendingDelete(category)} aria-label="Delete" className="grid size-9 place-items-center rounded-xl text-muted hover:bg-danger/10 hover:text-danger">
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                    {category.description && <p className="mt-3 font-serif text-[1.02rem] leading-relaxed text-ink-soft/85">{category.description}</p>}
                    <p className="mt-4 text-[0.7rem] font-semibold tracking-[0.18em] uppercase" style={{ color: category.color }}>
                      {category.storyCount} {category.storyCount === 1 ? "story" : "stories"}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {items.length === 0 && editing !== "new" && (
        <div className="rounded-3xl border border-dashed border-line-strong px-6 py-16 text-center">
          <p className="font-display text-2xl text-ink">No categories yet</p>
          <p className="mt-1 text-sm text-muted">Create one to start organising your stories.</p>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this category?"
        description={
          <>
            “<span className="text-ink">{pendingDelete?.name}</span>” will be removed.
            {pendingDelete?.storyCount
              ? ` Its ${pendingDelete.storyCount} ${pendingDelete.storyCount === 1 ? "story stays" : "stories stay"} published, just uncategorised.`
              : ""}
          </>
        }
        confirmLabel="Delete category"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
}
