import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/site/empty-state";
import { LibraryControls } from "@/components/site/library-controls";
import { WordReveal } from "@/components/site/reveal";
import { StoryGrid, StoryGridSkeleton } from "@/components/site/story-grid";
import { findStories, getCategories } from "@/lib/data/public";

export const metadata: Metadata = {
  title: "The Library",
  description: "Every story on Kathagora — search reflections on cinema, books and novels.",
  alternates: { canonical: "/stories" },
};

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

async function Library({ searchParams }: Pick<PageProps<"/stories">, "searchParams">) {
  const params = await searchParams;
  const query = first(params.q).slice(0, 100);
  const category = first(params.category).slice(0, 80);
  const [stories, categories] = await Promise.all([
    findStories(query, category),
    getCategories(),
  ]);
  const refs = categories.map(({ name, slug, color }) => ({ name, slug, color }));
  const active = categories.find((c) => c.slug === category);

  return (
    <>
      <LibraryControls categories={refs} query={query} category={category} />
      <p className="mt-10 mb-6 text-sm text-muted">
        {stories.length} {stories.length === 1 ? "story" : "stories"}
        {active && <> in <span className="text-ink">{active.name}</span></>}
        {query && <> matching “<span className="text-ink">{query}</span>”</>}
      </p>
      {stories.length > 0 ? (
        <StoryGrid key={`${query}|${category}`} stories={stories} eagerCount={3} />
      ) : (
        <EmptyState
          title={query || category ? "No stories found" : "The library is quiet"}
          description={
            query || category
              ? "Try another title, author or category — or clear the search to see everything."
              : "Stories will appear here as soon as they are published."
          }
          action={query || category ? { href: "/stories", label: "Clear search" } : undefined}
        />
      )}
    </>
  );
}

export default function StoriesPage({ searchParams }: PageProps<"/stories">) {
  return (
    <div className="container-page pt-36 md:pt-44">
      <header className="mb-14 max-w-3xl">
        <p className="eyebrow mb-5">The library</p>
        <h1 className="font-display text-[clamp(2.8rem,7vw,5.6rem)] leading-[0.98] font-[400] tracking-[-0.04em] text-ink">
          <WordReveal text="Every story," />
          <br />
          <span className="text-accent italic">
            <WordReveal text="in one place." delay={0.2} />
          </span>
        </h1>
      </header>
      <Suspense
        fallback={
          <>
            <div className="skeleton h-16 w-full rounded-2xl" />
            <div className="mt-6 mb-16 flex gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="skeleton h-9 w-24 rounded-full" />
              ))}
            </div>
            <StoryGridSkeleton />
          </>
        }
      >
        <Library searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
