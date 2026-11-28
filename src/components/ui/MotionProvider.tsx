"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { readSiteReduceMotion, ReduceMotionDefault, useReduceMotion, writeReduceMotionCookie } from "@/lib/motionPreference";

/**
 * Applies the site "Reduce motion" setting (or the OS setting) everywhere:
 * framer-motion skips transform/layout animations via MotionConfig, and html[data-reduce-motion]
 * stops CSS transitions and keyframes (globals.css).
 *
 * `initialReduce` is the site toggle as the server saw it (cookie). framer-motion reads `reducedMotion` only when
 * an element is created, so it must be right on the first render, not just after hydration.
 */
export function MotionProvider({ children, initialReduce = false }: { children: ReactNode; initialReduce?: boolean }) {
  return (
    <ReduceMotionDefault.Provider value={initialReduce}>
      <MotionConfigFromPreference>{children}</MotionConfigFromPreference>
    </ReduceMotionDefault.Provider>
  );
}

function MotionConfigFromPreference({ children }: { children: ReactNode }) {
  const reduce = useReduceMotion();

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(reduce);
  }, [reduce]);

  // Visitors who saved the setting before the cookie existed: mirror localStorage into the cookie once.
  useEffect(() => {
    writeReduceMotionCookie(readSiteReduceMotion());
  }, []);

  return <MotionConfig reducedMotion={reduce ? "always" : "user"}>{children}</MotionConfig>;
}
