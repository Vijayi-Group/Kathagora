import type { Metadata } from "next";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { PageHeader } from "@/components/admin/page-header";
import { listAdminCategories } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const categories = await listAdminCategories();
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:px-10">
      <PageHeader
        eyebrow="Organise"
        title="Categories"
        description="The worlds your stories belong to — each gets its own page, colour and place in the navigation."
      />
      <CategoriesManager initial={categories} />
    </div>
  );
}
