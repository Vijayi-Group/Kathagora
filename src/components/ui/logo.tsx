import { cn } from "@/lib/utils";

/** The Kathagora mark: an open book whose pages form a spotlight beam. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("size-8", className)}
    >
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="9.25" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
      <path d="M16 9.5c-2.6-1.7-5.6-2.1-8.5-1.4v14.4c2.9-.7 5.9-.3 8.5 1.4 2.6-1.7 5.6-2.1 8.5-1.4V8.1c-2.9-.7-5.9-.3-8.5 1.4Z" fill="var(--accent)" fillOpacity="0.16" stroke="var(--accent)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M16 9.5v14.4" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="16" cy="5.2" r="1.3" fill="var(--accent)" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-ink", className)}>
      <LogoMark className="size-8 shrink-0" />
      {!compact && (
        <span className="font-display text-[1.35rem] leading-none font-medium tracking-[-0.02em]">
          Katha<span className="text-accent italic">gora</span>
        </span>
      )}
    </span>
  );
}
