import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleSkeleton, ArticleView } from "@/components/site/article";
import { siteConfig } from "@/config/site";
import { getRelatedStories, getStoryBySlug } from "@/lib/data/public";

export async function generateMetadata({
  params,
}: PageProps<"/stories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);
  if (!story) return { title: "Story not found" };

  const description = story.excerpt || siteConfig.description;
  return {
    title: story.title,
    description,
    authors: [{ name: story.authorName }],
    alternates: { canonical: `/stories/${story.slug}` },
    openGraph: {
      type: "article",
      title: story.title,
      description,
      url: `/stories/${story.slug}`,
      publishedTime: story.publishedAt ?? undefined,
      modifiedTime: story.updatedAt,
      authors: [story.authorName],
      section: story.category?.name,
      tags: story.tags,
      images: story.coverImage ? [{ url: story.coverImage, alt: story.coverAlt || story.title }] : undefined,
    },
    twitter: {
      card: story.coverImage ? "summary_large_image" : "summary",
      title: story.title,
      description,
      images: story.coverImage ? [story.coverImage] : undefined,
    },
  };
}

async function Story({ params }: Pick<PageProps<"/stories/[slug]">, "params">) {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);
  if (!story) notFound();
  const related = await getRelatedStories(story.id, story.category?.slug ?? null, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: story.title,
    description: story.excerpt,
    image: story.coverImage ? [story.coverImage] : undefined,
    datePublished: story.publishedAt,
    dateModified: story.updatedAt,
    author: { "@type": "Person", name: story.authorName },
    publisher: { "@type": "Organization", name: siteConfig.name },
    mainEntityOfPage: `${siteConfig.url}/stories/${story.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ArticleView story={story} related={related} />
    </>
  );
}

export default function StoryPage({ params }: PageProps<"/stories/[slug]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Story params={params} />
    </Suspense>
  );
}
