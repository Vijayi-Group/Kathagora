"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <motion.span style={{ opacity, y }} className="mr-[0.24em] inline-block">
      {children}
    </motion.span>
  );
}

/** A statement that lights up word by word as you scroll through it. */
export function Manifesto({ text, signature }: { text: string; signature: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");

  return (
    <div ref={ref} className="mx-auto max-w-5xl text-center">
      <span aria-hidden className="mb-6 block font-display text-7xl leading-none text-accent italic">“</span>
      <p className="font-display text-[clamp(1.9rem,4.4vw,3.7rem)] leading-[1.15] font-[360] tracking-[-0.025em] text-ink" aria-label={text}>
        {words.map((word, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {word}
          </Word>
        ))}
      </p>
      <p className="eyebrow mt-10">{signature}</p>
    </div>
  );
}
