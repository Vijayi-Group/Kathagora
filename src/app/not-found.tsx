import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <div className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div aria-hidden className="grain" />
      <div
        aria-hidden
        className="animate-float absolute -top-1/4 left-1/2 -z-10 h-[80vh] w-[60vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] blur-2xl"
      />
      <Link href="/" className="absolute top-8 left-1/2 -translate-x-1/2">
        <Logo />
      </Link>
      <p className="font-display text-[clamp(7rem,24vw,16rem)] leading-none font-[300] tracking-[-0.06em] text-outline italic">
        404
      </p>
      <h1 className="-mt-4 font-display text-4xl tracking-tight text-ink md:text-5xl">
        This reel is <span className="text-accent italic">missing</span>.
      </h1>
      <p className="mt-5 max-w-md font-serif text-[1.15rem] leading-relaxed text-ink-soft italic">
        The page you were looking for has slipped out of the story. Perhaps it was never written — or perhaps
        it’s still waiting for its scene.
      </p>
      <Link href="/" className={buttonClasses({ size: "lg", className: "group mt-10" })}>
        <ArrowLeft className="size-4 transition-transform duration-500 group-hover:-translate-x-1" />
        Back to the beginning
      </Link>
    </div>
  );
}
