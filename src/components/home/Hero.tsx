"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLocale, useT } from "@/components/i18n/I18nProvider";
import { useReduceMotion } from "@/lib/motionPreference";

const EASE = [0.22, 1, 0.36, 1] as const;
const LETTER_STAGGER = 0.06;
const DRAW_DELAY = 0.5; // box starts drawing once the word is mostly in
const DRAW_SECONDS = 1.2;
const FLOAT_SECONDS = 6;

const MAX_DEPTH_PX = 56; // how far the back of the box sits behind the front

/** Open-box outline in real pixels (so the draw animation stays a clean line): front, back, joining edges. */
function boxPaths(w: number, h: number): string[] {
  const d = Math.min(MAX_DEPTH_PX, w * 0.06);
  return [
    `M0 ${d} H${w - d} V${h} H0 Z`,
    `M${d} 0 H${w} V${h - d}`,
    `M0 ${d} L${d} 0`,
    `M${w - d} ${d} L${w} 0`,
    `M${w - d} ${h} L${w} ${h - d}`,
  ];
}

/** First frame: the word NOSTALGIA, huge, inside a hand-drawn floating box. BEGIN below. */
export function Hero() {
  const t = useT();
  const { dir } = useLocale();
  const word = t("site.hero.word");
  // Arabic script (Urdu) joins letters: splitting it into per-letter spans would break the word apart.
  const letters = dir === "rtl" ? [word] : Array.from(word);
  const reduceMotion = useReduceMotion();
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative flex h-screen flex-col items-center justify-center gap-10 px-4 pt-24 md:gap-14 md:px-8">
      <h1 className="sr-only">{t("site.hero.title")}</h1>

      <motion.div
        ref={boxRef}
        aria-hidden
        className="relative flex min-h-[40vh] w-full max-w-[1400px] md:min-h-[60vh]"
        animate={reduceMotion ? undefined : { y: [0, -14, 0], rotate: [-0.6, 0.6, -0.6] }}
        transition={reduceMotion ? undefined : { duration: FLOAT_SECONDS, ease: "easeInOut", repeat: Infinity, delay: DRAW_DELAY + DRAW_SECONDS }}
      >
        {size && (
          <svg
            viewBox={`0 0 ${size.w} ${size.h}`}
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-ink"
          >
            {boxPaths(size.w, size.h).map((d, i) => (
              <motion.path
                key={i}
                d={d}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinejoin="round"
                initial={reduceMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: DRAW_SECONDS, ease: EASE, delay: DRAW_DELAY + i * 0.12 }}
              />
            ))}
          </svg>
        )}

        {/* Word sits in the front face (left/bottom of the box), clear of the depth edges. */}
        <div className="flex flex-1 flex-col items-center justify-center pt-14 pe-[6%] pb-4">
          <p className="flex font-serif text-[clamp(52px,19vw,300px)] md:text-[clamp(52px,17vw,300px)] leading-[0.9] tracking-[-0.01em] rtl:leading-[1.4]">
            {letters.map((letter, i) => (
              <motion.span
                key={`${letter}-${i}`}
                className="inline-block"
                initial={reduceMotion ? false : { opacity: 0, y: "0.35em" }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: EASE, delay: i * LETTER_STAGGER }}
              >
                {letter}
              </motion.span>
            ))}
          </p>
          <motion.p
            className="font-serif text-[clamp(28px,4vw,64px)] leading-none italic"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: EASE, delay: DRAW_DELAY + DRAW_SECONDS * 0.6 }}
          >
            {t("site.hero.inABox")}
          </motion.p>
        </div>
      </motion.div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE, delay: DRAW_DELAY + DRAW_SECONDS }}
      >
        <Link href="/survey" className="btn">
          {t("site.hero.begin")}&nbsp;<span aria-hidden className="inline-block rtl:-scale-x-100">▸</span>
        </Link>
      </motion.div>
    </section>
  );
}
