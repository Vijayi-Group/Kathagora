import Image from "next/image";
import { cn, isOptimizableImage } from "@/lib/utils";

/** next/image that optimises our own uploads and passes external URLs through. */
export function CoverImage({
  src,
  alt,
  sizes,
  priority,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  /** true: preload (hero). "eager": skip lazy-loading only (above-the-fold cards). */
  priority?: boolean | "eager";
  className?: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={priority === true}
      loading={priority ? "eager" : undefined}
      unoptimized={!isOptimizableImage(src)}
      className={cn("object-cover", className)}
    />
  );
}

/** Elegant typographic stand-in when a story has no cover image. */
export function CoverFallback({
  title,
  color = "var(--accent)",
  className,
}: {
  title: string;
  color?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex items-end overflow-hidden bg-surface p-6",
        className,
      )}
      style={{
        backgroundImage: `radial-gradient(120% 90% at 100% 0%, color-mix(in oklab, ${color} 38%, transparent), transparent 60%), radial-gradient(90% 80% at 0% 100%, color-mix(in oklab, ${color} 18%, transparent), transparent 70%)`,
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-6 -right-2 font-display text-[9rem] leading-none italic opacity-[0.12]"
        style={{ color }}
      >
        “
      </span>
      <span className="line-clamp-3 font-display text-2xl leading-tight text-ink/80 italic">
        {title}
      </span>
    </div>
  );
}
