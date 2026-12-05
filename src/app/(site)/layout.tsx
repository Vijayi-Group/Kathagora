import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { getCategories } from "@/lib/data/public";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const categories = await getCategories();
  const refs = categories.map(({ name, slug, color }) => ({ name, slug, color }));

  return (
    <>
      <div aria-hidden className="grain" />
      <SiteHeader categories={refs} />
      <main className="min-h-[70vh]">{children}</main>
      <SiteFooter categories={refs} />
    </>
  );
}
