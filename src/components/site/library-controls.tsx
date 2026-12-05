"use client";

import { motion } from "motion/react";
import { Loader2, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { CategoryRef } from "@/lib/types";
import { cn } from "@/lib/utils";

function buildHref(q: string, category: string) {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  if (category) params.set("category", category);
  const qs = params.toString();
  return qs ? `/stories?${qs}` : "/stories";
}

export function LibraryControls({
  categories,
  query,
  category,
}: {
  categories: CategoryRef[];
  query: string;
  category: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(query);
  const [pending, startTransition] = useTransition();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = setTimeout(() => {
      startTransition(() => router.replace(buildHref(value, category), { scroll: false }));
    }, 280);
    return () => clearTimeout(id);
  }, [value, category, router]);

  const pills = [{ name: "Everything", slug: "", color: "var(--accent)" }, ...categories];

  return (
    <div className="space-y-6">
      <label className="group relative block">
        <span className="sr-only">Search stories</span>
        <Search className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-muted transition-colors group-focus-within:text-accent" />
        <input
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search by title, film, book, author or tag…"
          className="h-16 w-full rounded-2xl border border-line bg-elevated/60 pr-14 pl-14 font-serif text-[1.15rem] text-ink outline-none placeholder:text-muted/70 transition-all duration-300 focus:border-accent focus:ring-4 focus:ring-accent-soft [&::-webkit-search-cancel-button]:hidden"
        />
        <span className="absolute top-1/2 right-5 -translate-y-1/2">
          {pending ? (
            <Loader2 className="size-5 animate-spin text-accent" />
          ) : value ? (
            <button type="button" aria-label="Clear search" onClick={() => setValue("")} className="text-muted hover:text-ink">
              <X className="size-5" />
            </button>
          ) : null}
        </span>
      </label>

      <div className="flex flex-wrap gap-2">
        {pills.map((pill) => {
          const active = pill.slug === category;
          return (
            <Link
              key={pill.slug || "all"}
              href={buildHref(value, pill.slug)}
              scroll={false}
              className={cn(
                "relative rounded-full border px-4 py-2 text-[0.82rem] font-medium transition-colors duration-300",
                active ? "border-transparent text-accent-ink" : "border-line text-ink-soft hover:border-line-strong hover:text-ink",
              )}
            >
              {active && (
                <motion.span
                  layoutId="library-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-accent"
                  transition={{ type: "spring", stiffness: 450, damping: 36 }}
                />
              )}
              {!active && pill.slug && (
                <span className="mr-2 inline-block size-1.5 rounded-full align-middle" style={{ background: pill.color }} />
              )}
              {pill.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
