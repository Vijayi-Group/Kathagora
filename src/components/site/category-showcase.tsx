"use client";

import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { CategorySummary } from "@/lib/types";
import { Stagger, staggerItem } from "./reveal";

function trackPointer(e: React.PointerEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
}

export function CategoryShowcase({ categories }: { categories: CategorySummary[] }) {
  return (
    <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {categories.map((category, i) => (
        <motion.div key={category.id} variants={staggerItem}>
          <Link
            href={`/category/${category.slug}`}
            onPointerMove={trackPointer}
            style={{ "--spot": `color-mix(in oklab, ${category.color} 22%, transparent)` } as React.CSSProperties}
            className="spotlight group relative flex h-full min-h-[260px] flex-col justify-between overflow-hidden rounded-[1.75rem] border border-line bg-elevated/40 p-7 transition-all duration-500 ease-out-expo hover:-translate-y-1 hover:border-line-strong"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -right-6 -bottom-10 font-display text-[10rem] leading-none italic opacity-[0.07] transition-all duration-700 ease-out-expo group-hover:-translate-y-3 group-hover:opacity-[0.14]"
              style={{ color: category.color }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="flex items-center justify-between">
              <span className="size-3 rounded-full shadow-[0_0_24px_4px] transition-transform duration-500 group-hover:scale-125" style={{ background: category.color, color: category.color }} />
              <span className="grid size-10 place-items-center rounded-full border border-line text-muted transition-all duration-500 ease-out-expo group-hover:rotate-45 group-hover:border-transparent group-hover:bg-ink group-hover:text-bg">
                <ArrowUpRight className="size-4" />
              </span>
            </div>
            <div>
              <h3 className="font-display text-[2rem] leading-tight tracking-tight text-ink">{category.name}</h3>
              {category.description && (
                <p className="mt-2 line-clamp-2 font-serif text-[0.98rem] leading-relaxed text-ink-soft/80">
                  {category.description}
                </p>
              )}
              <p className="mt-5 text-[0.72rem] font-semibold tracking-[0.2em] uppercase" style={{ color: category.color }}>
                {category.storyCount} {category.storyCount === 1 ? "story" : "stories"}
              </p>
            </div>
          </Link>
        </motion.div>
      ))}
    </Stagger>
  );
}
