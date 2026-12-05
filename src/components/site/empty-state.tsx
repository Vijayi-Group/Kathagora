import { Feather } from "lucide-react";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Reveal } from "./reveal";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: { href: string; label: string };
}) {
  return (
    <Reveal className="relative overflow-hidden rounded-[2rem] border border-dashed border-line-strong px-6 py-20 text-center">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_0%,var(--accent-soft),transparent)]" />
      <span className="mx-auto mb-6 grid size-14 place-items-center rounded-2xl border border-line bg-elevated text-accent">
        <Feather className="size-6" />
      </span>
      <h3 className="font-display text-3xl tracking-tight text-ink">{title}</h3>
      <p className="mx-auto mt-3 max-w-md font-serif text-[1.08rem] leading-relaxed text-ink-soft italic">{description}</p>
      {action && (
        <Link href={action.href} className={buttonClasses({ className: "mt-8" })}>
          {action.label}
        </Link>
      )}
    </Reveal>
  );
}
