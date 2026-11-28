"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useReduceMotion } from "@/lib/motionPreference";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Section fade-in, once, as it scrolls into view (opacity + 16px, 600ms). Static under reduced motion. */
export function Reveal({ children, className = "", as = "section", id, ariaLabelledby }: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div";
  id?: string;
  ariaLabelledby?: string;
}) {
  const reduce = useReduceMotion();
  const Tag = as === "section" ? motion.section : motion.div;
  if (reduce) {
    const Plain = as;
    return (
      <Plain id={id} aria-labelledby={ariaLabelledby} className={className}>
        {children}
      </Plain>
    );
  }
  return (
    <Tag
      id={id}
      aria-labelledby={ariaLabelledby}
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      {children}
    </Tag>
  );
}
