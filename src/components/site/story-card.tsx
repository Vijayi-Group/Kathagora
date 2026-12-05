"use client";

import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { CoverFallback, CoverImage } from "@/components/ui/cover-image";
import type { StoryCardData } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

function trackPointer(e: React.PointerEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
}

export function CategoryChip({
  category,
  className,
}: {
  category: StoryCardData["category"];
  className?: string;
}) {
  if (!category) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[0.7rem] font-semibold tracking-[0.18em] uppercase",
        className,
      )}
      style={{ color: category.color }}
    >
      <span className="size-1.5 rounded-full" style={{ background: category.color }} />
      {category.name}
    </span>
  );
}

export function StoryMeta({ story, className }: { story: StoryCardData; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-2 text-[0.78rem] text-muted", className)}>
      {story.publishedAt && <time dateTime={story.publishedAt}>{formatDate(story.publishedAt, true)}</time>}
      <span aria-hidden className="text-line-strong">/</span>
      <span>{story.readingMinutes} min read</span>
    </p>
  );
}

export function StoryCard({
  story,
  variant = "default",
  priority = false,
}: {
  story: StoryCardData;
  variant?: "default" | "wide" | "compact";
  priority?: boolean | "eager";
}) {
  const href = `/stories/${story.slug}`;
  const spot = story.category?.color
    ? `color-mix(in oklab, ${story.category.color} 16%, transparent)`
    : undefined;

  if (variant === "compact") {
    return (
      <Link href={href} className="group flex items-center gap-4 rounded-2xl p-2 transition-colors duration-300 hover:bg-surface/70">
        <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl">
          {story.coverImage ? (
            <CoverImage src={story.coverImage} alt={story.coverAlt || story.title} sizes="80px" className="transition-transform duration-700 ease-out-expo group-hover:scale-110" />
          ) : (
            <CoverFallback title="" color={story.category?.color} className="p-0" />
          )}
        </div>
        <div className="min-w-0">
          <CategoryChip category={story.category} className="mb-1" />
          <h3 className="line-clamp-2 font-display text-[1.05rem] leading-snug text-ink transition-colors group-hover:text-accent">
            {story.title}
          </h3>
        </div>
      </Link>
    );
  }

  const wide = variant === "wide";

  return (
    <motion.article
      whileHover="hover"
      initial="rest"
      animate="rest"
      onPointerMove={trackPointer}
      style={spot ? ({ "--spot": spot } as React.CSSProperties) : undefined}
      className={cn(
        "spotlight group relative h-full rounded-[1.75rem] border border-line bg-elevated/40 p-3 transition-[border-color,background-color] duration-500 hover:border-line-strong hover:bg-elevated/80",
        wide && "md:grid md:grid-cols-[1.25fr_1fr] md:gap-2",
      )}
    >
      <Link href={href} className="absolute inset-0 z-10 rounded-[inherit]" aria-label={story.title} />
      <div
        className={cn(
          "relative overflow-hidden rounded-[1.25rem] bg-surface",
          wide ? "aspect-[16/11] md:aspect-auto md:min-h-[420px]" : "aspect-[4/3]",
        )}
      >
        <motion.div
          className="absolute inset-0"
          variants={{ rest: { scale: 1 }, hover: { scale: 1.06 } }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        >
          {story.coverImage ? (
            <CoverImage
              src={story.coverImage}
              alt={story.coverAlt || story.title}
              priority={priority}
              sizes={wide ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
            />
          ) : (
            <CoverFallback title={story.workTitle || story.title} color={story.category?.color} />
          )}
        </motion.div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        <motion.span
          variants={{ rest: { scale: 0.6, opacity: 0, rotate: -45 }, hover: { scale: 1, opacity: 1, rotate: 0 } }}
          transition={{ type: "spring", stiffness: 380, damping: 24 }}
          className="absolute right-4 bottom-4 grid size-11 place-items-center rounded-full bg-accent text-accent-ink shadow-lg"
        >
          <ArrowUpRight className="size-5" />
        </motion.span>
      </div>

      <div className={cn("flex flex-col px-3 pt-5 pb-3", wide && "md:justify-end md:px-6 md:pb-6")}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <CategoryChip category={story.category} />
          {story.rating ? (
            <span className="text-[0.72rem] tracking-widest text-accent" aria-label={`Rated ${story.rating} of 5`}>
              {"★".repeat(story.rating)}
              <span className="text-line-strong">{"★".repeat(5 - story.rating)}</span>
            </span>
          ) : null}
        </div>
        <h3
          className={cn(
            "font-display leading-[1.12] tracking-[-0.015em] text-balance text-ink",
            wide ? "text-[1.9rem] md:text-[2.6rem]" : "text-[1.5rem]",
          )}
        >
          <span className="bg-[linear-gradient(var(--accent),var(--accent))] bg-[length:0%_1.5px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-700 ease-out-expo group-hover:bg-[length:100%_1.5px]">
            {story.title}
          </span>
        </h3>
        {story.excerpt && (
          <p
            className={cn(
              "mt-3 font-serif text-[1.02rem] leading-relaxed text-ink-soft/85",
              wide ? "line-clamp-4" : "line-clamp-2",
            )}
          >
            {story.excerpt}
          </p>
        )}
        {story.workTitle && (
          <p className="mt-3 text-[0.78rem] text-muted">
            On <span className="font-medium text-ink-soft italic">{story.workTitle}</span>
            {story.workCreator && <> · {story.workCreator}</>}
            {story.workYear && <> · {story.workYear}</>}
          </p>
        )}
        <StoryMeta story={story} className="mt-4" />
      </div>
    </motion.article>
  );
}
