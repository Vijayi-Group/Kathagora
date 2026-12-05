"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowRight, BookOpen, Clapperboard, Feather } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { CoverFallback, CoverImage } from "@/components/ui/cover-image";
import type { StoryCardData } from "@/lib/types";
import { formatDate, initials } from "@/lib/utils";
import { CategoryChip } from "./story-card";
import { WordReveal } from "./reveal";

const EASE = [0.16, 1, 0.3, 1] as const;

function ScrollCue() {
  return (
    <motion.a
      href="#latest"
      aria-label="Scroll to latest stories"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.6, duration: 1 }}
      className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] tracking-[0.3em] text-muted uppercase md:flex"
    >
      Scroll
      <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}>
        <ArrowDown className="size-4" />
      </motion.span>
    </motion.a>
  );
}

/** Full-bleed cinematic hero for a featured story. */
export function FeaturedHero({ story }: { story: StoryCardData }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] items-end overflow-hidden">
      <motion.div style={{ y: imageY }} className="absolute inset-0 -z-20">
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.18, opacity: 0 }}
          animate={{ scale: 1.02, opacity: 1 }}
          transition={{ duration: 2.6, ease: EASE }}
        >
          {story.coverImage ? (
            <CoverImage src={story.coverImage} alt={story.coverAlt || story.title} sizes="100vw" priority />
          ) : (
            <CoverFallback title="" color={story.category?.color} />
          )}
        </motion.div>
      </motion.div>
      {/* Cinematic grading */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,var(--bg)_2%,color-mix(in_oklab,var(--bg)_70%,transparent)_34%,transparent_70%)]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--bg)_75%,transparent),transparent_65%)]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/50 to-transparent" />

      <motion.div style={{ y: contentY, opacity: fade }} className="container-page pt-40 pb-20 md:pb-28">
        <div className="max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mb-6 flex flex-wrap items-center gap-4"
          >
            <span className="rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-[0.68rem] font-semibold tracking-[0.22em] text-accent uppercase backdrop-blur">
              Featured story
            </span>
            <CategoryChip category={story.category} />
          </motion.div>

          <h1 className="font-display text-[clamp(2.6rem,7vw,6.2rem)] leading-[0.98] font-[420] tracking-[-0.035em] text-balance text-ink">
            <WordReveal text={story.title} delay={0.45} />
          </h1>

          {story.excerpt && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.9 }}
              className="mt-7 max-w-2xl font-serif text-[clamp(1.1rem,1.6vw,1.35rem)] leading-relaxed text-ink-soft italic"
            >
              {story.excerpt}
            </motion.p>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.1 }}
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5"
          >
            <Link href={`/stories/${story.slug}`} className={buttonClasses({ size: "lg", className: "group" })}>
              Read the story
              <ArrowRight className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-1" />
            </Link>
            <div className="flex items-center gap-3 text-sm text-ink-soft">
              <span className="grid size-9 place-items-center rounded-full border border-line-strong bg-surface/60 font-display text-xs text-accent backdrop-blur">
                {initials(story.authorName)}
              </span>
              <span>
                <span className="block font-medium text-ink">{story.authorName}</span>
                <span className="text-xs text-muted">
                  {formatDate(story.publishedAt)} · {story.readingMinutes} min read
                </span>
              </span>
            </div>
          </motion.div>
        </div>
      </motion.div>
      <ScrollCue />
    </section>
  );
}

const WORLDS = [
  { word: "cinema", icon: Clapperboard },
  { word: "books", icon: BookOpen },
  { word: "novels", icon: Feather },
];

/** Brand hero shown until the first featured story exists. */
export function BrandHero({ hasStories }: { hasStories: boolean }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % WORLDS.length), 2600);
    return () => clearInterval(id);
  }, []);
  const World = WORLDS[index];

  return (
    <section className="relative isolate flex min-h-[92svh] items-center overflow-hidden">
      {/* Projector light */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="animate-float absolute -top-1/3 left-1/2 h-[120%] w-[70%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] blur-2xl" />
        <div className="animate-float absolute top-1/3 -left-1/4 h-[70%] w-[50%] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,#e0644a_14%,transparent),transparent)] blur-3xl [animation-delay:-3s]" />
        <div className="absolute inset-0 bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)] bg-[size:72px_72px] opacity-60" />
      </div>

      <div className="container-page pt-32 pb-20 text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="eyebrow mb-8"
        >
          Kathā · story &nbsp;✦&nbsp; Agora · gathering place
        </motion.p>
        <h1 className="mx-auto max-w-5xl font-display text-[clamp(2.8rem,8vw,7.4rem)] leading-[0.95] font-[380] tracking-[-0.04em] text-ink">
          <WordReveal text="Where every story" delay={0.35} />
          <br />
          <span className="inline-flex items-baseline gap-[0.25em] italic">
            <WordReveal text="finds its" delay={0.6} />
            <span className="relative inline-grid overflow-hidden pb-[0.12em] text-accent">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={World.word}
                  initial={{ y: "100%", opacity: 0, filter: "blur(8px)" }}
                  animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
                  exit={{ y: "-100%", opacity: 0, filter: "blur(8px)" }}
                  transition={{ duration: 0.8, ease: EASE }}
                  className="[grid-area:1/1]"
                >
                  {World.word}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1 }}
          className="mx-auto mt-8 max-w-xl font-serif text-[1.2rem] leading-relaxed text-ink-soft italic"
        >
          A celebration of the tales we watch, read and carry — reflections on cinema, books and novels.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="mt-11 flex flex-wrap items-center justify-center gap-3"
        >
          <Link href={hasStories ? "#latest" : "/about"} className={buttonClasses({ size: "lg", className: "group" })}>
            <World.icon className="size-4" />
            {hasStories ? "Start reading" : "Discover Kathagora"}
            <ArrowRight className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-1" />
          </Link>
          <Link href="/stories" className={buttonClasses({ size: "lg", variant: "outline" })}>
            Browse the library
          </Link>
        </motion.div>
      </div>
      {hasStories && <ScrollCue />}
    </section>
  );
}
