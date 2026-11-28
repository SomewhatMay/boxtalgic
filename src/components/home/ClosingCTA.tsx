"use client";

import Link from "next/link";
import { motion } from "framer-motion";

/** Figma "Closing CTA" (28:61): centred serif line + BEGIN button, fades in on scroll. */
export function ClosingCTA() {
  return (
    <motion.section
      className="flex flex-col items-center gap-12 px-4 text-center md:px-8"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <h2 className="font-serif text-[clamp(40px,4.444vw,64px)] leading-[1.3]">Begin your archive.</h2>
      <Link href="/survey" className="btn">
        BEGIN ▸
      </Link>
    </motion.section>
  );
}
