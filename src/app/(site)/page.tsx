import { CategoryShowcase } from "@/components/site/category-showcase";
import { EmptyState } from "@/components/site/empty-state";
import { BrandHero, FeaturedHero } from "@/components/site/hero";
import { Manifesto } from "@/components/site/manifesto";
import { Marquee } from "@/components/site/marquee";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { StoryCard } from "@/components/site/story-card";
import { StoryGrid } from "@/components/site/story-grid";
import {
  getCategories,
  getFeaturedStories,
  getLatestStories,
} from "@/lib/data/public";

export default async function HomePage() {
  const [featured, latest, categories] = await Promise.all([
    getFeaturedStories(4),
    getLatestStories(13),
    getCategories(),
  ]);

  const hero = featured[0];
  const picks = featured.slice(1);
  const pickIds = new Set(featured.map((s) => s.id));
  const feed = latest.filter((s) => !pickIds.has(s.id)).slice(0, 7);
  const hasStories = latest.length > 0;

  return (
    <>
      {hero ? <FeaturedHero story={hero} /> : <BrandHero hasStories={hasStories} />}

      <Marquee
        className="mt-4"
        words={[...categories.map((c) => c.name), "Stories", "Celebrated"]}
      />

      <section id="latest" className="container-page scroll-mt-24 pt-28">
        <SectionHeading
          eyebrow="Fresh from the desk"
          title={
            <>
              The latest <span className="text-accent italic">stories</span>
            </>
          }
          description="New reflections on the films we can’t stop thinking about and the pages we keep returning to."
          href={hasStories ? "/stories" : undefined}
        />
        {feed.length > 0 ? (
          <StoryGrid stories={feed} leadWide={feed.length > 1} />
        ) : hasStories ? (
          <StoryGrid stories={latest.slice(0, 6)} />
        ) : (
          <EmptyState
            title="The stage is set"
            description="The first story hasn’t been told yet. Open the writers’ desk and raise the curtain."
            action={{ href: "/admin", label: "Open the writers’ desk" }}
          />
        )}
      </section>

      {picks.length > 0 && (
        <section className="container-page pt-32">
          <div className="grid gap-12 rounded-[2.25rem] border border-line bg-elevated/40 p-6 md:p-12 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <p className="eyebrow mb-4">Editor’s picks</p>
              <h2 className="font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.04] tracking-[-0.03em] text-ink">
                Stories we can’t <span className="text-accent italic">stop recommending</span>
              </h2>
              <p className="mt-5 max-w-md font-serif text-[1.1rem] leading-relaxed text-ink-soft/85 italic">
                Hand-picked from the archive — the ones that linger long after the credits and the last page.
              </p>
            </Reveal>
            <div className="divide-y divide-line">
              {picks.map((story, i) => (
                <Reveal key={story.id} delay={i * 0.08} className="py-2 first:pt-0 last:pb-0">
                  <StoryCard story={story} variant="compact" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {categories.length > 0 && (
        <section className="container-page pt-32">
          <SectionHeading
            eyebrow="Choose your world"
            title={
              <>
                Every kind of <span className="text-accent italic">story</span>
              </>
            }
            href="/stories"
            linkLabel="Browse the library"
          />
          <CategoryShowcase categories={categories} />
        </section>
      )}

      <section className="container-page py-40">
        <Manifesto
          text="We gather here for the stories that changed us — the scene that stayed, the sentence we underlined, the ending we still argue about."
          signature="The Kathagora promise"
        />
      </section>
    </>
  );
}
