"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  BookText,
  Check,
  CloudOff,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Info,
  Loader2,
  Rocket,
  Save,
  Settings2,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Switch, inputClasses } from "@/components/ui/fields";
import { saveStory } from "@/lib/actions/stories";
import type { CategorySummary, EditableStory, StoryStatus } from "@/lib/types";
import type { StorageMode } from "@/lib/upload-client";
import { cn, formatDate, slugify } from "@/lib/utils";
import { CoverUploader } from "./cover-uploader";
import { RichEditor } from "./rich-editor";
import { RatingInput, TagInput } from "./tag-input";

type Form = Omit<EditableStory, "id" | "publishedAt" | "updatedAt">;

function toForm(s: EditableStory): Form {
  return {
    title: s.title,
    slug: s.slug,
    excerpt: s.excerpt,
    content: s.content,
    coverImage: s.coverImage,
    coverAlt: s.coverAlt,
    categoryId: s.categoryId,
    tags: s.tags,
    authorName: s.authorName,
    workTitle: s.workTitle,
    workCreator: s.workCreator,
    workYear: s.workYear,
    rating: s.rating,
    status: s.status,
    featured: s.featured,
  };
}

const snapshot = (f: Form) => JSON.stringify(f);

function Panel({
  title,
  icon,
  children,
  delay = 0,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, delay }}
      className="rounded-3xl border border-line bg-elevated/60 p-5"
    >
      <h2 className="mb-4 flex items-center gap-2 text-[0.72rem] font-semibold tracking-[0.16em] text-muted uppercase">
        <span className="text-accent">{icon}</span>
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </motion.section>
  );
}

function SaveIndicator({
  saving,
  dirty,
  updatedAt,
  status,
}: {
  saving: boolean;
  dirty: boolean;
  updatedAt: string | null;
  status: StoryStatus;
}) {
  const key = saving ? "saving" : dirty ? "dirty" : updatedAt ? "saved" : "new";
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={key}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2 }}
        className="hidden items-center gap-1.5 text-xs text-muted sm:inline-flex"
      >
        {key === "saving" && (<><Loader2 className="size-3.5 animate-spin text-accent" /> Saving…</>)}
        {key === "dirty" && (
          <>
            <CloudOff className="size-3.5 text-accent" />
            {status === "published" ? "Unpublished changes" : "Unsaved changes"}
          </>
        )}
        {key === "saved" && (
          <>
            <Check className="size-3.5 text-success" /> Saved{" "}
            {updatedAt && new Date(updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </>
        )}
        {key === "new" && (<><Sparkles className="size-3.5 text-accent" /> New story</>)}
      </motion.span>
    </AnimatePresence>
  );
}

export function StoryEditor({
  initial,
  categories,
  storageMode,
  defaultAuthor,
}: {
  initial: EditableStory;
  categories: CategorySummary[];
  storageMode: StorageMode;
  defaultAuthor: string;
}) {
  const [id, setId] = useState(initial.id);
  const [form, setForm] = useState<Form>(() => toForm(initial));
  const [saved, setSaved] = useState(() => snapshot(toForm(initial)));
  const [meta, setMeta] = useState({ publishedAt: initial.publishedAt, updatedAt: initial.updatedAt });
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [words, setWords] = useState(0);
  const [saving, setSaving] = useState(false);

  const formRef = useRef(form);
  const idRef = useRef(id);
  const savingRef = useRef(false);
  const savedRef = useRef(saved);
  useEffect(() => {
    formRef.current = form;
  }, [form]);
  useEffect(() => {
    savedRef.current = saved;
  }, [saved]);

  const dirty = snapshot(form) !== saved;

  const update = useCallback(<K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  }, []);

  const onTitle = (title: string) => {
    setForm((f) => ({ ...f, title, slug: slugTouched ? f.slug : slugify(title) }));
  };

  const onContent = useCallback((html: string, count: number, isInitial: boolean) => {
    setWords(count);
    setForm((f) => ({ ...f, content: html }));
    if (isInitial) {
      // Adopt the editor's normalised HTML as the saved baseline.
      setSaved((s) => snapshot({ ...(JSON.parse(s) as Form), content: html }));
    }
  }, []);

  const save = useCallback(
    async (opts: { status?: StoryStatus; auto?: boolean } = {}): Promise<boolean> => {
      if (savingRef.current) return false;
      const payload: Form = { ...formRef.current, status: opts.status ?? formRef.current.status };
      if (!payload.title.trim()) {
        if (!opts.auto) toast.error("Give your story a title first.");
        return false;
      }
      savingRef.current = true;
      setSaving(true);
      const wasNew = !idRef.current;
      const statusChanged = payload.status !== (JSON.parse(savedRef.current) as Form).status;
      try {
        const res = await saveStory({ id: idRef.current, ...payload });
        if (!res.ok) {
          toast.error(res.error);
          return false;
        }
        const { data } = res;
        idRef.current = data.id;
        setId(data.id);
        setForm((f) => ({ ...f, slug: data.slug, status: data.status }));
        setSaved(snapshot({ ...payload, slug: data.slug, status: data.status }));
        setSlugTouched(true);
        setMeta({ publishedAt: data.publishedAt, updatedAt: data.updatedAt });
        if (wasNew) window.history.replaceState(null, "", `/admin/stories/${data.id}`);

        if (!opts.auto) {
          if (statusChanged && data.status === "published") {
            toast.success("Published! Your story is live.", {
              action: { label: "View", onClick: () => window.open(`/stories/${data.slug}`, "_blank") },
            });
          } else if (statusChanged && data.status === "draft") {
            toast.success("Moved back to drafts.");
          } else {
            toast.success(data.status === "published" ? "Changes are live." : "Draft saved.");
          }
        }
        return true;
      } catch {
        toast.error("Couldn’t reach the server. Your changes are still here — try again.");
        return false;
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    },
    [],
  );

  // Autosave drafts a moment after typing stops.
  useEffect(() => {
    if (!dirty || form.status !== "draft" || !form.title.trim()) return;
    const timer = setTimeout(() => void save({ auto: true }), 2500);
    return () => clearTimeout(timer);
  }, [form, dirty, save]);

  // ⌘/Ctrl + S
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save]);

  // Leaving the editor inside the app (sidebar, back link) flushes unsaved drafts.
  const dirtyRef = useRef(dirty);
  useEffect(() => {
    dirtyRef.current = dirty;
  }, [dirty]);
  useEffect(() => {
    return () => {
      const f = formRef.current;
      if (dirtyRef.current && f.status === "draft" && f.title.trim()) {
        void saveStory({ id: idRef.current, ...f });
      }
    };
  }, []);

  // Warn before leaving with unsaved work.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  async function preview() {
    const win = window.open("about:blank", "_blank");
    const ok = dirty || !idRef.current ? await save() : true;
    if (!ok || !idRef.current) {
      win?.close();
      return;
    }
    const target = formRef.current.status === "published" ? `/stories/${formRef.current.slug}` : `/admin/preview/${idRef.current}`;
    if (win) win.location.href = target;
  }

  const published = form.status === "published";
  const savedStatus = (JSON.parse(saved) as Form).status;
  const category = categories.find((c) => c.id === form.categoryId);

  return (
    <div>
      {/* ── Top bar ── */}
      <div className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl max-lg:top-16">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 md:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/admin/stories" className="group grid size-9 shrink-0 place-items-center rounded-xl text-muted transition-colors hover:bg-surface hover:text-ink" aria-label="Back to stories">
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
            </Link>
            <StatusBadge status={savedStatus} />
            <SaveIndicator saving={saving} dirty={dirty} updatedAt={meta.updatedAt} status={savedStatus} />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={preview} disabled={saving}>
              <Eye className="size-4" /> <span className="hidden sm:inline">Preview</span>
            </Button>
            {savedStatus === "published" ? (
              <>
                <Button variant="secondary" size="sm" onClick={() => save({ status: "draft" })} disabled={saving}>
                  <EyeOff className="size-4" /> <span className="hidden sm:inline">Unpublish</span>
                </Button>
                <Button size="sm" onClick={() => save({ status: "published" })} loading={saving} disabled={!dirty}>
                  {!saving && <Save className="size-4" />} Update
                </Button>
              </>
            ) : (
              <>
                <Button variant="secondary" size="sm" onClick={() => save({ status: "draft" })} disabled={saving}>
                  <Save className="size-4" /> <span className="hidden sm:inline">Save draft</span>
                </Button>
                <Button size="sm" onClick={() => save({ status: "published" })} loading={saving}>
                  {!saving && <Rocket className="size-4" />} Publish
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 md:px-10 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* ── Writing canvas ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mx-auto w-full max-w-[46rem]"
        >
          {category && (
            <p className="mb-4 inline-flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.2em] uppercase" style={{ color: category.color }}>
              <span className="size-1.5 rounded-full" style={{ background: category.color }} />
              {category.name}
            </p>
          )}
          <textarea
            value={form.title}
            onChange={(e) => onTitle(e.target.value.replace(/\n/g, " "))}
            placeholder="Title of your story"
            rows={1}
            maxLength={200}
            aria-label="Title"
            className="w-full resize-none bg-transparent font-display text-[clamp(2.2rem,4.5vw,3.4rem)] leading-[1.08] font-[420] tracking-[-0.03em] text-ink outline-none [field-sizing:content] placeholder:text-muted/40"
          />
          <textarea
            value={form.excerpt}
            onChange={(e) => update("excerpt", e.target.value.replace(/\n/g, " "))}
            placeholder="A short line that pulls readers in…"
            rows={1}
            maxLength={600}
            aria-label="Excerpt"
            className="mt-3 w-full resize-none bg-transparent font-serif text-[1.3rem] leading-relaxed text-ink-soft italic outline-none [field-sizing:content] placeholder:text-muted/40"
          />
          <div className="my-8 h-px bg-gradient-to-r from-accent/60 via-line to-transparent" />
          <RichEditor initialContent={initial.content} storageMode={storageMode} onChange={onContent} />
        </motion.div>

        {/* ── Settings ── */}
        <aside className="space-y-4 xl:sticky xl:top-24 xl:max-h-[calc(100svh-7rem)] xl:overflow-y-auto xl:pr-1 xl:pb-6">
          <Panel title="Publishing" icon={<Rocket className="size-3.5" />}>
            <Switch
              checked={form.featured}
              onChange={(v) => update("featured", v)}
              label="Feature this story"
              description="Shown in the homepage spotlight"
            />
            <div className="rounded-2xl bg-surface/60 p-3.5 text-xs leading-relaxed text-muted">
              {meta.publishedAt ? (
                <>First published <span className="text-ink">{formatDate(meta.publishedAt)}</span></>
              ) : (
                "Not published yet — publish when the final scene is ready."
              )}
              {published && id && (
                <a href={`/stories/${form.slug}`} target="_blank" rel="noreferrer" className="mt-1 block truncate text-accent hover:underline">
                  /stories/{form.slug}
                </a>
              )}
            </div>
          </Panel>

          <Panel title="Cover image" icon={<ImageIcon className="size-3.5" />} delay={0.05}>
            <CoverUploader value={form.coverImage} onChange={(url) => update("coverImage", url)} storageMode={storageMode} />
            <Field label="Caption / alt text" hint="Describes the image for screen readers and appears under the cover.">
              {(fid) => <Input id={fid} value={form.coverAlt} onChange={(e) => update("coverAlt", e.target.value)} placeholder="A still from the opening scene…" maxLength={300} />}
            </Field>
          </Panel>

          <Panel title="Details" icon={<Settings2 className="size-3.5" />} delay={0.1}>
            <Field label="Category">
              {(fid) => (
                <select
                  id={fid}
                  value={form.categoryId ?? ""}
                  onChange={(e) => update("categoryId", e.target.value || null)}
                  className={cn(inputClasses, "appearance-none bg-[length:16px] bg-[right_0.8rem_center] bg-no-repeat pr-9")}
                  style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23888' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
                >
                  <option value="">Uncategorised</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="Tags" hint="Press Enter or comma to add.">
              {(fid) => <TagInput id={fid} value={form.tags} onChange={(tags) => update("tags", tags)} />}
            </Field>
            <Field label="Author">
              {(fid) => <Input id={fid} value={form.authorName} onChange={(e) => update("authorName", e.target.value)} placeholder={defaultAuthor} maxLength={120} />}
            </Field>
            <Field label="URL" hint={<>kathagora…/stories/<span className="text-ink-soft">{form.slug || "your-story"}</span></>}>
              {(fid) => (
                <Input
                  id={fid}
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    update("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-{2,}/g, "-"));
                  }}
                  placeholder="generated-from-the-title"
                  maxLength={100}
                />
              )}
            </Field>
          </Panel>

          <Panel title="About the work" icon={<BookText className="size-3.5" />} delay={0.15}>
            <p className="-mt-1 text-xs leading-relaxed text-muted">The film, book or novel this story is about. All optional.</p>
            <Field label="Title of the film / book">
              {(fid) => <Input id={fid} value={form.workTitle} onChange={(e) => update("workTitle", e.target.value)} placeholder="e.g. Cinema Paradiso" maxLength={200} />}
            </Field>
            <div className="grid grid-cols-[1fr_88px] gap-3">
              <Field label="Director / author">
                {(fid) => <Input id={fid} value={form.workCreator} onChange={(e) => update("workCreator", e.target.value)} maxLength={200} />}
              </Field>
              <Field label="Year">
                {(fid) => <Input id={fid} value={form.workYear} onChange={(e) => update("workYear", e.target.value)} inputMode="numeric" maxLength={20} />}
              </Field>
            </div>
            <Field label="Your rating">{() => <RatingInput value={form.rating} onChange={(v) => update("rating", v)} />}</Field>
          </Panel>

          <Panel title="Story stats" icon={<Info className="size-3.5" />} delay={0.2}>
            <dl className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl bg-surface/60 py-3">
                <dt className="text-[0.68rem] tracking-wider text-muted uppercase">Words</dt>
                <dd className="font-display text-2xl text-ink tabular-nums">{words.toLocaleString()}</dd>
              </div>
              <div className="rounded-2xl bg-surface/60 py-3">
                <dt className="text-[0.68rem] tracking-wider text-muted uppercase">Read time</dt>
                <dd className="font-display text-2xl text-ink tabular-nums">{Math.max(1, Math.round(words / 220))}m</dd>
              </div>
            </dl>
            <p className="text-center text-[0.7rem] text-muted">
              Drafts save automatically · <kbd className="rounded border border-line px-1 font-mono">Ctrl</kbd>+<kbd className="rounded border border-line px-1 font-mono">S</kbd> to save
            </p>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
