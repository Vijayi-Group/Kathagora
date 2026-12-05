import type { Metadata } from "next";
import { ArrowRight, BookMarked, Clock, FileText, PenLine, Sparkles, Star } from "lucide-react";
import Link from "next/link";
import { CategoryBars, Greeting, StatCard } from "@/components/admin/dashboard-parts";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { FadeIn } from "@/components/site/article-parts";
import { buttonClasses } from "@/components/ui/button";
import { CoverFallback, CoverImage } from "@/components/ui/cover-image";
import { getDashboardData } from "@/lib/data/admin";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-10">
      <PageHeader
        eyebrow="Dashboard"
        title={
          <>
            <Greeting />, <span className="text-accent italic">storyteller</span>.
          </>
        }
        description="Here’s how your stories are doing today."
        actions={
          <Link href="/admin/stories/new" className={buttonClasses({ className: "group" })}>
            <PenLine className="size-4" /> Write a story
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={0} label="Total stories" value={data.total} hint="Everything on your desk" icon={<FileText className="size-4" />} />
        <StatCard index={1} label="Published" value={data.published} hint="Live for readers now" icon={<BookMarked className="size-4" />} />
        <StatCard index={2} label="Drafts" value={data.drafts} hint="Waiting for their final scene" icon={<PenLine className="size-4" />} />
        <StatCard index={3} label="Reading time" value={data.totalReadingMinutes} suffix=" min" hint="Across published stories" icon={<Clock className="size-4" />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <FadeIn delay={0.3} className="rounded-3xl border border-line bg-elevated/60 p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-xl text-ink">Recent stories</h2>
            <Link href="/admin/stories" className="group inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-accent">
              See all <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          {data.recent.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center">
              <Sparkles className="mx-auto mb-4 size-6 text-accent" />
              <p className="font-display text-xl text-ink">A blank page, full of promise.</p>
              <p className="mt-1 text-sm text-muted">Your first story is one click away.</p>
              <Link href="/admin/stories/new" className={buttonClasses({ className: "mt-6", size: "sm" })}>
                Start writing
              </Link>
            </div>
          ) : (
            <ul className="-mx-2 divide-y divide-line">
              {data.recent.map((story) => (
                <li key={story.id}>
                  <Link href={`/admin/stories/${story.id}`} className="group flex items-center gap-4 rounded-2xl px-2 py-3 transition-colors hover:bg-surface/70">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-surface">
                      {story.coverImage ? (
                        <CoverImage src={story.coverImage} alt="" sizes="56px" />
                      ) : (
                        <CoverFallback title="" color={story.category?.color} className="p-0" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-ink transition-colors group-hover:text-accent">{story.title}</p>
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                        {story.category && (
                          <span className="inline-flex items-center gap-1">
                            <span className="size-1.5 rounded-full" style={{ background: story.category.color }} />
                            {story.category.name}
                          </span>
                        )}
                        <span>Edited {formatDate(story.updatedAt, true)}</span>
                      </p>
                    </div>
                    {story.featured && <Star className="size-4 fill-accent text-accent" />}
                    <StatusBadge status={story.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </FadeIn>

        <div className="space-y-6">
          <FadeIn delay={0.4} className="rounded-3xl border border-line bg-elevated/60 p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-xl text-ink">By category</h2>
              <Link href="/admin/categories" className="text-xs font-medium text-muted hover:text-accent">Manage</Link>
            </div>
            {data.categories.length ? (
              <CategoryBars categories={data.categories} />
            ) : (
              <p className="text-sm text-muted">No categories yet.</p>
            )}
          </FadeIn>

          <FadeIn delay={0.5}>
            <Link
              href="/admin/stories/new"
              className="group relative block overflow-hidden rounded-3xl bg-accent p-6 text-accent-ink transition-transform duration-500 ease-out-expo hover:-translate-y-1"
            >
              <div aria-hidden className="absolute -right-6 -bottom-12 font-display text-[9rem] leading-none italic opacity-15">“</div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase opacity-70">Featured stories: {data.featured}</p>
              <p className="mt-3 font-display text-2xl leading-tight">Every story deserves a stage. What will you tell next?</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold">
                Start a new story <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
              </span>
            </Link>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
