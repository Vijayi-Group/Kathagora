// Plain, serialisable shapes shared by server and client components.

export type CategoryRef = {
  name: string;
  slug: string;
  color: string;
};

export type CategorySummary = CategoryRef & {
  id: string;
  description: string;
  storyCount: number;
};

export type StoryCardData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  coverAlt: string;
  category: CategoryRef | null;
  tags: string[];
  authorName: string;
  workTitle: string;
  workCreator: string;
  workYear: string;
  rating: number | null;
  featured: boolean;
  readingMinutes: number;
  publishedAt: string | null;
};

export type StoryDetailData = StoryCardData & {
  content: string;
  updatedAt: string;
};

export type StoryStatus = "draft" | "published";

export type AdminStoryRow = {
  id: string;
  title: string;
  slug: string;
  status: StoryStatus;
  featured: boolean;
  coverImage: string | null;
  category: CategoryRef | null;
  readingMinutes: number;
  updatedAt: string;
  publishedAt: string | null;
};

export type EditableStory = {
  id: string | null;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  coverAlt: string;
  categoryId: string | null;
  tags: string[];
  authorName: string;
  workTitle: string;
  workCreator: string;
  workYear: string;
  rating: number | null;
  status: StoryStatus;
  featured: boolean;
  publishedAt: string | null;
  updatedAt: string | null;
};

export type ActionResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type SavedStory = {
  id: string;
  slug: string;
  status: StoryStatus;
  publishedAt: string | null;
  updatedAt: string;
};
