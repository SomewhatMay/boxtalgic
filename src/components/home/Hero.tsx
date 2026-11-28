"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { HeroMeta } from "./HeroMeta";
import { ScrollCue } from "./ScrollCue";

const EASE = [0.22, 1, 0.36, 1] as const;
const LINES = [
  { text: "EVERY SCENT, SONG AND PLACE" },
  { text: "STILL" },
  { text: "REMEMBERS YOU", italic: true },
] as const;

/** Figma "Hero" (28:25): three-line serif statement, meta line, BEGIN button. */
export function Hero() {
  return (
    <section className="relative flex h-screen flex-col px-4 pt-[clamp(112px,28vh,256px)] md:px-8">
      <div className="flex flex-col gap-8">
        <h1 className="text-hero">
          {LINES.map((line, i) => (
            <motion.span
              key={line.text}
              className={`block ${"italic" in line ? "italic" : ""}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.12 }}
            >
              {line.text}
            </motion.span>
          ))}
        </h1>
        <HeroMeta />
      </div>
      <Link href="/survey" className="btn mt-16 self-start">
        BEGIN ▸
      </Link>
      <ScrollCue />
    </section>
  );
}
