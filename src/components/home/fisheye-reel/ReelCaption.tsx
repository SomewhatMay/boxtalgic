"use client";

import { AnimatePresence, motion, type MotionValue } from "framer-motion";
import { memo } from "react";
import { ReelHeading, ReelNumeral } from "@/components/home/film-reel/ReelText";
import type { ReelState } from "@/lib/reel";

const EASE = [0.22, 1, 0.36, 1] as const;

type Props = {
  state: ReelState;
  activeIndex: number; // the ONLY animation key: same frame -> no animation at all
  counter: string;
  progress: MotionValue<number>;
  compact: boolean;
};

/**
 * HTML caption under the reel. Re-renders only when activeIndex changes (memo; the parent
 * updates state only on a frame change), so it stays perfectly still during continuous scrolling.
 */
export const ReelCaption = memo(function ReelCaption({ state, activeIndex, counter, progress, compact }: Props) {
  return (
    <div className={compact ? "px-4" : "px-8"}>
      <div className="flex items-center justify-between gap-6">
        <p className="label" aria-hidden>
          {counter}
        </p>
        <div className="relative h-px w-[228px] max-w-[40%] bg-rule" aria-hidden>
          <motion.div className="absolute inset-0 origin-left bg-ink will-change-transform" style={{ scaleX: progress }} />
        </div>
      </div>
      <div aria-live="polite" className={compact ? "mt-4 min-h-[260px]" : "mt-4 h-[clamp(150px,20vh,200px)]"}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeIndex}
            className={compact ? "flex flex-col gap-3" : "grid grid-cols-[minmax(0,228fr)_minmax(0,540fr)_minmax(0,80fr)_minmax(0,520fr)]"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.25, ease: EASE } }}
          >
            <ReelNumeral value={state.numeral} className={compact ? "text-[64px]" : "text-[clamp(80px,14vh,160px)]"} />
            <div className={compact ? "" : "pt-6"}>
              <ReelHeading state={state} />
            </div>
            {!compact && <span />}
            <p className={`body-copy ${compact ? "" : "pt-12"}`}>{state.body}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
});
