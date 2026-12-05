import { cacheLife } from "next/cache";
import { Rss } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { siteConfig } from "@/config/site";
import type { CategoryRef } from "@/lib/types";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter({ categories }: { categories: CategoryRef[] }) {
  return (
    <footer className="relative mt-32 overflow-hidden border-t border-line">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] blur-2xl"
      />
      <div className="container-page relative grid gap-14 py-20 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-5 font-serif text-[1.08rem] leading-relaxed text-ink-soft italic">
            {siteConfig.description}
          </p>
        </div>
        <div>
          <h4 className="eyebrow mb-5">Explore</h4>
          <ul className="space-y-3 text-sm">
            <li><Link className="text-ink-soft transition-colors hover:text-accent" href="/stories">All stories</Link></li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link className="text-ink-soft transition-colors hover:text-accent" href={`/category/${c.slug}`}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="eyebrow mb-5">Kathagora</h4>
          <ul className="space-y-3 text-sm">
            <li><Link className="text-ink-soft transition-colors hover:text-accent" href="/about">About</Link></li>
            <li>
              <a className="inline-flex items-center gap-1.5 text-ink-soft transition-colors hover:text-accent" href="/feed.xml">
                <Rss className="size-3.5" /> RSS feed
              </a>
            </li>
            <li><Link className="text-ink-soft transition-colors hover:text-accent" href="/admin" prefetch={false}>Writers’ desk</Link></li>
          </ul>
        </div>
      </div>
      <div className="container-page relative">
        <p
          aria-hidden
          className="pointer-events-none -mb-[0.22em] font-display text-[clamp(4.5rem,17vw,15rem)] leading-none font-[350] tracking-[-0.05em] text-outline italic select-none"
        >
          Kathagora
        </p>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted sm:flex-row">
          <p>© <CopyrightYear /> {siteConfig.name}. Every story deserves a stage.</p>
          <p className="tracking-widest uppercase">Made with love for stories</p>
        </div>
      </div>
    </footer>
  );
}
