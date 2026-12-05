import type { StoryCardData } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Stagger, StaggerItem } from "./reveal";
import { StoryCard } from "./story-card";

export function StoryGrid({
  stories,
  leadWide = false,
  eagerCount = 0,
  className,
}: {
  stories: StoryCardData[];
  leadWide?: boolean;
  /** How many leading cards are above the fold and should not lazy-load. */
  eagerCount?: number;
  className?: string;
}) {
  return (
    <Stagger className={cn("grid gap-5 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {stories.map((story, i) => {
        const wide = leadWide && i === 0;
        return (
          <StaggerItem key={story.id} className={cn(wide && "sm:col-span-2 lg:col-span-3")}>
            <StoryCard story={story} variant={wide ? "wide" : "default"} priority={i < eagerCount ? "eager" : false} />
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}

export function StoryGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-[1.75rem] border border-line p-3">
          <div className="skeleton aspect-[4/3] rounded-[1.25rem]" />
          <div className="space-y-3 px-3 pt-5 pb-3">
            <div className="skeleton h-3 w-20" />
            <div className="skeleton h-6 w-4/5" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-3 w-28" />
          </div>
        </div>
      ))}
    </div>
  );
}
