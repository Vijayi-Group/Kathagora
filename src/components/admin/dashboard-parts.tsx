"use client";

import { animate, motion, useInView } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CategorySummary } from "@/lib/types";

const subscribe = () => () => {};

function greetingFor(hour: number) {
  if (hour < 5) return "Burning the midnight oil";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function Greeting() {
  const hour = useSyncExternalStore(subscribe, () => new Date().getHours(), () => 12);
  return <>{greetingFor(hour)}</>;
}

export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

export function StatCard({
  label,
  value,
  suffix,
  hint,
  icon,
  index,
}: {
  label: string;
  value: number;
  suffix?: string;
  hint: string;
  icon: React.ReactNode;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.1 + index * 0.08 }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-3xl border border-line bg-elevated/60 p-6 transition-colors duration-500 hover:border-line-strong"
    >
      <div aria-hidden className="absolute -top-16 -right-16 size-40 rounded-full bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
      <div className="flex items-center justify-between">
        <p className="text-[0.78rem] font-medium text-muted">{label}</p>
        <span className="grid size-9 place-items-center rounded-xl bg-surface text-accent">{icon}</span>
      </div>
      <p className="mt-4 font-display text-[2.6rem] leading-none tracking-tight text-ink">
        <CountUp value={value} suffix={suffix} />
      </p>
      <p className="mt-2 text-xs text-muted">{hint}</p>
    </motion.div>
  );
}

export function CategoryBars({ categories }: { categories: CategorySummary[] }) {
  const max = Math.max(1, ...categories.map((c) => c.storyCount));
  return (
    <ul className="space-y-5">
      {categories.map((c, i) => (
        <li key={c.id}>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-ink">
              <span className="size-2 rounded-full" style={{ background: c.color }} />
              {c.name}
            </span>
            <span className="tabular-nums text-muted">{c.storyCount}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface">
            <motion.div
              className="h-full rounded-full"
              style={{ background: c.color }}
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(c.storyCount ? 6 : 0, (c.storyCount / max) * 100)}%` }}
              transition={{ duration: 1.2, delay: 0.3 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
