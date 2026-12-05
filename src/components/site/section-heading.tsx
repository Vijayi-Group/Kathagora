import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View all",
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <Reveal className={cn("mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        <p className="eyebrow mb-4">{eyebrow}</p>
        <h2 className="font-display text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.02] font-[400] tracking-[-0.03em] text-balance text-ink">
          {title}
        </h2>
        {description && (
          <p className="mt-4 font-serif text-[1.1rem] leading-relaxed text-ink-soft/85 italic">{description}</p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-2 text-sm font-medium text-ink-soft transition-colors hover:text-accent"
        >
          {linkLabel}
          <span className="grid size-8 place-items-center rounded-full border border-line transition-all duration-500 ease-out-expo group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
            <ArrowRight className="size-3.5 transition-transform duration-500 group-hover:translate-x-0.5" />
          </span>
        </Link>
      )}
    </Reveal>
  );
}
