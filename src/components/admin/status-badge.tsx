import type { StoryStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: StoryStatus; className?: string }) {
  const published = status === "published";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.7rem] font-semibold",
        published
          ? "border-success/25 bg-success/10 text-success"
          : "border-line-strong bg-surface text-muted",
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", published ? "bg-success animate-pulse" : "bg-muted")} />
      {published ? "Published" : "Draft"}
    </span>
  );
}
