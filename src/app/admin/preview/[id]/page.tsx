import type { Metadata } from "next";
import { Eye, Pencil } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleSkeleton, ArticleView } from "@/components/site/article";
import { getPreviewStory } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Preview" };

async function Preview({ params }: Pick<PageProps<"/admin/preview/[id]">, "params">) {
  const { id } = await params;
  const story = await getPreviewStory(id);
  if (!story) notFound();

  return (
    <>
      <div className="fixed inset-x-0 bottom-6 z-[65] flex justify-center px-4">
        <div className="flex items-center gap-3 rounded-full border border-line-strong bg-elevated/90 py-2 pr-2 pl-5 text-sm shadow-2xl backdrop-blur-xl">
          <Eye className="size-4 text-accent" />
          <span className="text-ink-soft">
            Preview{story.publishedAt ? "" : " · not yet published"}
          </span>
          <Link
            href={`/admin/stories/${story.id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 font-medium text-accent-ink transition-colors hover:bg-accent-bright"
          >
            <Pencil className="size-3.5" /> Keep editing
          </Link>
        </div>
      </div>
      <ArticleView story={story} preview />
    </>
  );
}

export default function PreviewPage({ params }: PageProps<"/admin/preview/[id]">) {
  return (
    <div className="pb-32">
      <div aria-hidden className="grain" />
      <Suspense fallback={<ArticleSkeleton />}>
        <Preview params={params} />
      </Suspense>
    </div>
  );
}
