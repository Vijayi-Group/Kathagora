"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function TagInput({
  id,
  value,
  onChange,
}: {
  id?: string;
  value: string[];
  onChange: (tags: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  function commit(raw: string) {
    const parts = raw
      .split(",")
      .map((t) => t.trim().toLowerCase().replace(/^#/, ""))
      .filter(Boolean)
      .map((t) => t.slice(0, 40));
    if (!parts.length) return;
    const next = Array.from(new Set([...value, ...parts])).slice(0, 20);
    onChange(next);
    setDraft("");
  }

  return (
    <div
      className={cn(
        "flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border border-line bg-bg/60 px-2 py-1.5 transition-all duration-300 hover:border-line-strong focus-within:border-accent focus-within:bg-bg focus-within:ring-4 focus-within:ring-accent-soft",
      )}
    >
      <AnimatePresence initial={false}>
        {value.map((tag) => (
          <motion.span
            key={tag}
            layout
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="inline-flex items-center gap-1 rounded-lg bg-accent-soft py-1 pr-1 pl-2 text-xs font-medium text-accent"
          >
            #{tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="grid size-4 place-items-center rounded hover:bg-accent hover:text-accent-ink"
            >
              <X className="size-3" />
            </button>
          </motion.span>
        ))}
      </AnimatePresence>
      <input
        id={id}
        value={draft}
        onChange={(e) => {
          if (e.target.value.includes(",")) commit(e.target.value);
          else setDraft(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit(draft);
          } else if (e.key === "Backspace" && !draft && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => commit(draft)}
        placeholder={value.length ? "" : "drama, nolan, classics…"}
        className="min-w-[6rem] flex-1 bg-transparent px-1 py-1 text-sm text-ink outline-none placeholder:text-muted/70"
      />
    </div>
  );
}

export function RatingInput({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value ?? 0;
  return (
    <div className="flex items-center gap-3">
      <div className="flex" onMouseLeave={() => setHover(null)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <motion.button
            key={n}
            type="button"
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.85 }}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(value === n ? null : n)}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            className={cn("px-0.5 text-2xl transition-colors", n <= shown ? "text-accent" : "text-line-strong")}
          >
            ★
          </motion.button>
        ))}
      </div>
      {value ? (
        <button type="button" onClick={() => onChange(null)} className="text-xs text-muted hover:text-ink">
          Clear
        </button>
      ) : (
        <span className="text-xs text-muted">Optional</span>
      )}
    </div>
  );
}
