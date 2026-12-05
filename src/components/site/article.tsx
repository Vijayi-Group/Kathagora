import { ArrowLeft, Clock } from "lucide-react";
import Link from "next/link";
import type { StoryCardData, StoryDetailData } from "@/lib/types";
import { formatDate, initials } from "@/lib/utils";
import { FadeIn, ParallaxCover, ReadingProgress, ShareButton } from "./article-parts";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";
import { CategoryChip } from "./story-card";
import { StoryGrid } from "./story-grid";
import { WordReveal } from "./reveal";

function WorkCard({ story }: { story: StoryDetailData }) {
  if (!story.workTitle) return null;
  return (
    <Reveal className="mx-auto my-14 max-w-[44rem]">
      <aside className="relative overflow-hidden rounded-3xl border border-line bg-elevated/60 p-6 sm:p-7">
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 w-1"
          style={{ background: story.category?.color ?? "var(--accent)" }}
        />
        <p className="eyebrow mb-3">This story is about</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-2xl leading-tight text-ink italic">{story.workTitle}</p>
            {(story.workCreator || story.workYear) && (
              <p className="mt-1 text-sm text-muted">
                {story.workCreator}
                {story.workCreator && story.workYear && " · "}
                {story.workYear}
              </p>
            )}
          </div>
          {story.rating ? (
            <div className="text-right">
              <p className="text-lg tracking-[0.2em] text-accent" aria-label={`Rated ${story.rating} out of 5`}>
                {"★".repeat(story.rating)}
                <span className="text-line-strong">{"★".repeat(5 - story.rating)}</span>
              </p>
              <p className="text-[0.68rem] tracking-[0.2em] text-muted uppercase">Our verdict</p>
            </div>
          ) : null}
        </div>
      </aside>
    </Reveal>
  );
}

export function ArticleView({
  story,
  related = [],
  preview = false,
}: {
  story: StoryDetailData;
  related?: StoryCardData[];
  preview?: boolean;
}) {
  return (
    <article>
      <ReadingProgress />
      <header className="container-page pt-32 md:pt-40">
        <div className="mx-auto max-w-4xl text-center">
          <FadeIn className="mb-10 flex items-center justify-center gap-6">
            <Link
              href={preview ? "/admin/stories" : "/stories"}
              className="group inline-flex items-center gap-2 text-[0.8rem] font-medium text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="size-4 transition-transform duration-500 ease-out-expo group-hover:-translate-x-1" />
              {preview ? "Back to desk" : "All stories"}
            </Link>
            <CategoryChip category={story.category} />
          </FadeIn>

          <h1 className="font-display text-[clamp(2.4rem,6vw,5rem)] leading-[1.02] font-[420] tracking-[-0.035em] text-balance text-ink">
            <WordReveal text={story.title} delay={0.1} stagger={0.045} />
          </h1>

          {story.excerpt && (
            <FadeIn delay={0.5}>
              <p className="mx-auto mt-7 max-w-2xl font-serif text-[clamp(1.15rem,1.8vw,1.4rem)] leading-relaxed text-ink-soft italic text-balance">
                {story.excerpt}
              </p>
            </FadeIn>
          )}

          <FadeIn delay={0.65} className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <div className="flex items-center gap-3 text-left">
              <span className="grid size-10 place-items-center rounded-full border border-line-strong bg-surface font-display text-sm text-accent">
                {initials(story.authorName)}
              </span>
              <div>
                <p className="text-sm font-medium text-ink">{story.authorName}</p>
                <p className="text-xs text-muted">
                  {story.publishedAt ? (
                    <time dateTime={story.publishedAt}>{formatDate(story.publishedAt)}</time>
                  ) : (
                    "Unpublished draft"
                  )}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm text-muted">
              <Clock className="size-4" /> {story.readingMinutes} min read
            </span>
            <ShareButton title={story.title} />
          </FadeIn>
        </div>
      </header>

      {story.coverImage && (
        <div className="container-page mt-14 md:mt-20">
          <div className="mx-auto max-w-6xl">
            <ParallaxCover src={story.coverImage} alt={story.coverAlt || story.title} />
            {story.coverAlt && (
              <p className="mt-3 text-center text-xs text-muted italic">{story.coverAlt}</p>
            )}
          </div>
        </div>
      )}

      <div className="container-page">
        <WorkCard story={story} />
        <FadeIn delay={story.coverImage ? 0.2 : 0.8}>
          <div
            className={`story-prose has-dropcap mx-auto max-w-[42rem] ${story.workTitle ? "" : "mt-16"}`}
            dangerouslySetInnerHTML={{ __html: story.content || "<p><em>This story is waiting for its first words.</em></p>" }}
          />
        </FadeIn>

        <Reveal className="mx-auto mt-16 max-w-[42rem]">
          <div className="flex flex-col items-center gap-8 border-t border-line pt-10">
            <span className="text-accent">✦</span>
            {story.tags.length > 0 && (
              <ul className="flex flex-wrap justify-center gap-2">
                {story.tags.map((tag) => (
                  <li key={tag}>
                    <Link
                      href={`/stories?q=${encodeURIComponent(tag)}`}
                      className="inline-block rounded-full border border-line px-3.5 py-1.5 text-xs text-ink-soft transition-colors hover:border-accent hover:text-accent"
                    >
                      #{tag}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <ShareButton title={story.title} />
          </div>
        </Reveal>
      </div>

      {related.length > 0 && (
        <section className="container-page mt-32">
          <SectionHeading
            eyebrow="Keep reading"
            title={<>More stories <span className="text-accent italic">you may love</span></>}
            href="/stories"
          />
          <StoryGrid stories={related} />
        </section>
      )}
    </article>
  );
}

export function ArticleSkeleton() {
  return (
    <div className="container-page pt-40">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-5">
        <div className="skeleton h-4 w-40" />
        <div className="skeleton h-14 w-full" />
        <div className="skeleton h-14 w-3/4" />
        <div className="skeleton mt-4 h-5 w-2/3" />
        <div className="skeleton mt-6 h-10 w-72" />
      </div>
      <div className="skeleton mx-auto mt-16 aspect-[16/9] max-w-6xl rounded-[2rem]" />
    </div>
  );
}
