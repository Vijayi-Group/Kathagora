import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EmptyState } from "@/components/site/empty-state";
import { FadeIn } from "@/components/site/article-parts";
import { WordReveal } from "@/components/site/reveal";
import { StoryGrid, StoryGridSkeleton } from "@/components/site/story-grid";
import { findStories, getCategoryBySlug } from "@/lib/data/public";

export async function generateMetadata({
  params,
}: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.name,
    description: category.description || `Stories about ${category.name} on Kathagora.`,
    alternates: { canonical: `/category/${category.slug}` },
  };
}

async function CategoryContent({ params }: Pick<PageProps<"/category/[slug]">, "params">) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const stories = await findStories("", category.slug);

  return (
    <>
      <header className="relative isolate overflow-hidden pt-40 pb-20 md:pt-48">
        <div
          aria-hidden
          className="animate-float absolute -top-40 left-1/2 -z-10 h-[38rem] w-[60rem] -translate-x-1/2 rounded-full blur-3xl"
          style={{ background: `radial-gradient(closest-side, color-mix(in oklab, ${category.color} 22%, transparent), transparent)` }}
        />
        <div className="container-page text-center">
          <FadeIn>
            <p className="eyebrow mb-6 inline-flex items-center gap-2" style={{ color: category.color }}>
              <span className="size-2 rounded-full" style={{ background: category.color }} />
              {category.storyCount} {category.storyCount === 1 ? "story" : "stories"}
            </p>
          </FadeIn>
          <h1 className="font-display text-[clamp(3.2rem,10vw,8.5rem)] leading-[0.92] font-[380] tracking-[-0.045em] text-ink italic">
            <WordReveal text={category.name} delay={0.1} />
          </h1>
          {category.description && (
            <FadeIn delay={0.4}>
              <p className="mx-auto mt-7 max-w-xl font-serif text-[1.2rem] leading-relaxed text-ink-soft italic">
                {category.description}
              </p>
            </FadeIn>
          )}
        </div>
      </header>
      <div className="container-page">
        {stories.length > 0 ? (
          <StoryGrid stories={stories} leadWide={stories.length > 3} eagerCount={3} />
        ) : (
          <EmptyState
            title="Waiting for its first story"
            description={`Nothing in ${category.name} yet — but the lights are dimming and the reel is loading.`}
            action={{ href: "/stories", label: "Explore other stories" }}
          />
        )}
      </div>
    </>
  );
}

export default function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="container-page pt-48">
          <div className="mx-auto mb-20 flex max-w-xl flex-col items-center gap-5">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton h-24 w-full" />
            <div className="skeleton h-5 w-3/4" />
          </div>
          <StoryGridSkeleton />
        </div>
      }
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}
