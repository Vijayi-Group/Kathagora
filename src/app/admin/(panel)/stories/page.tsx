import type { Metadata } from "next";
import { PenLine } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { StoriesTable } from "@/components/admin/stories-table";
import { buttonClasses } from "@/components/ui/button";
import { listAdminStories } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Stories" };

export default async function AdminStoriesPage() {
  const stories = await listAdminStories();
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-10">
      <PageHeader
        eyebrow="Library"
        title="Stories"
        description="Write, edit, publish and feature every story on Kathagora."
        actions={
          <Link href="/admin/stories/new" className={buttonClasses()}>
            <PenLine className="size-4" /> New story
          </Link>
        }
      />
      <StoriesTable initial={stories} />
    </div>
  );
}
