"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";

const WORDS = [
  "Once upon a time", "Fade in", "Chapter One", "The End?", "Roll credits",
  "Plot twist", "Act III", "Epilogue", "Close-up", "Prologue", "Flashback", "Cut to black",
];

export function LoginScene() {
  return (
    <div className="relative hidden overflow-hidden border-r border-line bg-elevated lg:flex lg:flex-col lg:justify-between lg:p-14">
      <div aria-hidden className="absolute inset-0">
        <div className="animate-float absolute -top-1/4 -left-1/4 h-[80%] w-[80%] rounded-full bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] blur-2xl" />
        <div className="animate-float absolute -right-1/4 -bottom-1/4 h-[70%] w-[70%] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,#e0644a_12%,transparent),transparent)] blur-3xl [animation-delay:-4s]" />
        {WORDS.map((word, i) => (
          <motion.span
            key={word}
            className="absolute font-display whitespace-nowrap text-ink/[0.07] italic"
            style={{
              top: `${8 + ((i * 37) % 84)}%`,
              left: `${(i * 53) % 78}%`,
              fontSize: `${1.4 + ((i * 7) % 5) * 0.6}rem`,
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: [0, -14, 0] }}
            transition={{
              opacity: { delay: 0.2 + i * 0.08, duration: 1.2 },
              y: { duration: 7 + (i % 4), repeat: Infinity, ease: "easeInOut", delay: i * 0.3 },
            }}
          >
            {word}
          </motion.span>
        ))}
      </div>

      <Link href="/" className="relative">
        <Logo />
      </Link>

      <motion.blockquote
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, delay: 0.3 }}
        className="relative max-w-lg"
      >
        <span className="block font-display text-7xl leading-none text-accent italic">“</span>
        <p className="font-display text-[2.4rem] leading-[1.12] tracking-[-0.02em] text-ink">
          Every great story begins with someone brave enough to <span className="text-accent italic">write the first line</span>.
        </p>
        <footer className="eyebrow mt-8">Kathagora · Writers’ desk</footer>
      </motion.blockquote>
    </div>
  );
}
