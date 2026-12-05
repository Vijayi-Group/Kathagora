import type { Metadata } from "next";
import { BookOpen, Clapperboard, Feather } from "lucide-react";
import Link from "next/link";
import { FadeIn } from "@/components/site/article-parts";
import { Reveal, WordReveal } from "@/components/site/reveal";
import { buttonClasses } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: "Kathagora — a gathering place where stories from cinema, books and novels are celebrated.",
};

const pillars = [
  {
    icon: Clapperboard,
    title: "Cinema",
    text: "The frame, the score, the silence before the cut — we write about films the way they make us feel.",
  },
  {
    icon: BookOpen,
    title: "Books",
    text: "Ideas that rearrange how we see the world, and the books that carried them to us.",
  },
  {
    icon: Feather,
    title: "Novels",
    text: "Characters we grew up with and worlds we never quite left. Long-form love letters to fiction.",
  },
];

export default function AboutPage() {
  return (
    <div className="container-page pt-36 md:pt-48">
      <header className="mx-auto max-w-4xl text-center">
        <FadeIn>
          <p className="eyebrow mb-6">Kathā + Agora</p>
        </FadeIn>
        <h1 className="font-display text-[clamp(2.8rem,7vw,5.8rem)] leading-[0.98] font-[400] tracking-[-0.04em] text-ink">
          <WordReveal text="A gathering place" />
          <br />
          <span className="text-accent italic">
            <WordReveal text="for stories." delay={0.25} />
          </span>
        </h1>
        <FadeIn delay={0.5}>
          <p className="mx-auto mt-8 max-w-2xl font-serif text-[1.3rem] leading-relaxed text-ink-soft italic">
            In Sanskrit, <em>kathā</em> means story. In ancient Greece, the <em>agora</em> was the open square
            where people gathered to talk. Kathagora is both: a place to meet around the stories we love.
          </p>
        </FadeIn>
      </header>

      <div className="mx-auto mt-28 grid max-w-6xl gap-5 md:grid-cols-3">
        {pillars.map((pillar, i) => (
          <Reveal key={pillar.title} delay={i * 0.1}>
            <div className="h-full rounded-[1.75rem] border border-line bg-elevated/40 p-8 transition-colors duration-500 hover:border-line-strong">
              <span className="mb-8 grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent">
                <pillar.icon className="size-5" />
              </span>
              <h2 className="font-display text-3xl tracking-tight text-ink">{pillar.title}</h2>
              <p className="mt-3 font-serif text-[1.05rem] leading-relaxed text-ink-soft/85">{pillar.text}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal className="mx-auto mt-28 max-w-[42rem]">
        <div className="story-prose has-dropcap">
          <p>
            Some stories end when the credits roll or the cover closes. The best ones don’t. They follow us
            home, rearrange a memory, lend us a sentence we didn’t know we needed. Kathagora exists for those
            stories — and for the conversations they start.
          </p>
          <p>
            Here you’ll find reflections, reviews and essays: on the films that shaped a generation and the
            quiet ones nobody talks about, on novels that kept us up past midnight, on books that changed our
            minds. No hurry, no noise. Just a well-lit room, a good seat, and a story worth celebrating.
          </p>
          <hr />
        </div>
        <div className="mt-4 text-center">
          <Link href="/stories" className={buttonClasses({ size: "lg" })}>
            Step into the library
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
