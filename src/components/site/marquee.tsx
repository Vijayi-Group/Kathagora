import { cn } from "@/lib/utils";

/** An endless band of words, like titles rolling past a marquee. */
export function Marquee({ words, className }: { words: string[]; className?: string }) {
  const items = words.length ? words : ["Stories"];
  const row = (hidden: boolean) => (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {Array.from({ length: 3 }).flatMap((_, r) =>
        items.map((word, i) => (
          <span key={`${r}-${i}`} className="flex items-center">
            <span
              className={cn(
                "px-8 font-display text-[clamp(2.4rem,6vw,5rem)] leading-none tracking-tight italic",
                (r * items.length + i) % 2 === 0 ? "text-ink" : "text-outline",
              )}
            >
              {word}
            </span>
            <span className="text-2xl text-accent">✦</span>
          </span>
        )),
      )}
    </div>
  );

  return (
    <div
      className={cn(
        "group relative flex overflow-hidden border-y border-line py-8 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]",
        className,
      )}
    >
      <div className="animate-marquee flex w-max group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
