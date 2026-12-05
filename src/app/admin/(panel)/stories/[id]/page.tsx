import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryEditor } from "@/components/admin/story-editor";
import { siteConfig } from "@/config/site";
import { getEditableStory, listAdminCategories } from "@/lib/data/admin";
import { getStorageMode } from "@/lib/storage";

export const metadata: Metadata = { title: "Edit story" };

export default async function EditStoryPage({ params }: PageProps<"/admin/stories/[id]">) {
  const { id } = await params;
  const [story, categories] = await Promise.all([
    getEditableStory(id),
    listAdminCategories(),
  ]);
  if (!story) notFound();

  return (
    <StoryEditor
      key={story.id}
      initial={story}
      categories={categories}
      storageMode={getStorageMode()}
      defaultAuthor={siteConfig.defaultAuthor}
    />
  );
}
