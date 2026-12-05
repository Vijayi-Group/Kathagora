"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { Check, Link2, Share2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { CoverImage } from "@/components/ui/cover-image";

export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-accent via-accent-bright to-accent"
    />
  );
}

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // dismissed — fall back to copying
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied — pass the story on.");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Couldn’t copy the link.");
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="group inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[0.8rem] font-medium text-ink-soft transition-all duration-300 hover:border-accent hover:text-accent"
    >
      {copied ? <Check className="size-3.5" /> : <Share2 className="size-3.5 transition-transform group-hover:-rotate-12" />}
      {copied ? "Copied" : "Share"}
    </button>
  );
}

export function CopyLinkInline() {
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied");
      }}
      className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent"
    >
      <Link2 className="size-4" /> Copy link
    </button>
  );
}

export function ParallaxCover({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1.2, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="relative aspect-[16/9] overflow-hidden rounded-[1.75rem] bg-surface shadow-soft md:rounded-[2.25rem]"
    >
      <motion.div style={{ y }} className="absolute -inset-y-[9%] inset-x-0">
        <CoverImage src={src} alt={alt} sizes="(min-width: 1280px) 1200px, 100vw" priority />
      </motion.div>
    </motion.div>
  );
}

export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
