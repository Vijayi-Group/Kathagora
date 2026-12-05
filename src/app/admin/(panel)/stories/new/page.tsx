import type { Metadata } from "next";
import { StoryEditor } from "@/components/admin/story-editor";
import { siteConfig } from "@/config/site";
import { listAdminCategories } from "@/lib/data/admin";
import { getStorageMode } from "@/lib/storage";
import type { EditableStory } from "@/lib/types";

export const metadata: Metadata = { title: "New story" };

const blank: EditableStory = {
  id: null,
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: null,
  coverAlt: "",
  categoryId: null,
  tags: [],
  authorName: "",
  workTitle: "",
  workCreator: "",
  workYear: "",
  rating: null,
  status: "draft",
  featured: false,
  publishedAt: null,
  updatedAt: null,
};

export default async function NewStoryPage() {
  const categories = await listAdminCategories();
  return (
    <StoryEditor
      initial={blank}
      categories={categories}
      storageMode={getStorageMode()}
      defaultAuthor={siteConfig.defaultAuthor}
    />
  );
}
