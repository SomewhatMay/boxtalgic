"use client";

import Link from "next/link";
import { AnimatePresence, motion, transform, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { REEL_STATES, REEL_TICKS, STRIP } from "@/lib/reel";
import { FilmStrip } from "./FilmStrip";
import { ReelHeading, ReelNumeral } from "./ReelText";

const EASE = [0.22, 1, 0.36, 1] as const;
const DESIGN_WIDTH = 1440;
const STRIP_BOX_HEIGHT = 540; // strip + its 1° tilt across the viewport
const DWELL = 0.06; // fraction of scroll each state holds still
const LAST = REEL_STATES.length - 1;
// Snappy, critically-damped follow: smooths wheel steps without trailing the scroll.
const FOLLOW_SPRING = { stiffness: 260, damping: 40, mass: 0.6, restDelta: 0.5 } as const;
const ENTRY_SLIDE_X = 480; // strip slides in from the right by this many Figma px
const ENTRY_RISE_Y = 48;
// Figma columns @1440: numeral 228 · heading 540 · gap 80 · body 520
// Fixed-height text row (h-[190px]) keeps the strip from resizing between states.
const GRID = "grid grid-cols-[minmax(0,228fr)_minmax(0,540fr)_minmax(0,80fr)_minmax(0,520fr)]";

/** Strip x (Figma px) that should sit at the viewport centre for each state. */
function focusX(frameIndex: number | null): number {
  if (frameIndex === null) return STRIP.leaderX;
  return STRIP.framesLeft + frameIndex * STRIP.framePitch + STRIP.frameWidth / 2;
}

/** Piecewise mapping scroll progress -> strip translateX, pausing on each state. */
function buildMapping(centre: number) {
  const input: number[] = [];
  const output: number[] = [];
  REEL_STATES.forEach((state, i) => {
    const at = i / LAST;
    const x = centre - focusX(state.frameIndex);
    input.push(Math.max(0, at - DWELL), Math.min(1, at + DWELL));
    output.push(x, x);
  });
  return transform(input, output);
}

/** Desktop: pinned 100vh stage; vertical scroll pans the film strip (Figma "Reel 0–4"). */
export function ReelDesktop() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.75);
  const mappingRef = useRef(buildMapping(DESIGN_WIDTH / 2));
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const rawX = useTransform(scrollYProgress, (p) => mappingRef.current(p));
  const x = useSpring(rawX, FOLLOW_SPRING);

  // Entrance: as the section scrolls into view, the stage fades/rises in and the strip slides in.
  const { scrollYProgress: entry } = useScroll({ target: sectionRef, offset: ["start end", "start start"] });
  const entryOpacity = useTransform(entry, [0.2, 0.8], [0, 1]);
  const entryY = useTransform(entry, [0, 1], [ENTRY_RISE_Y, 0]);
  const entryX = useTransform(entry, [0, 1], [ENTRY_SLIDE_X, 0]);
  const stripX = useTransform(() => x.get() + entryX.get());

  const activeRef = useRef(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.round(p * LAST);
    if (next === activeRef.current) return; // only re-render when the step changes
    activeRef.current = next;
    setActive(next);
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const next = Math.min(1, width / DESIGN_WIDTH, height / STRIP_BOX_HEIGHT);
      mappingRef.current = buildMapping(width / 2 / next);
      rawX.set(mappingRef.current(scrollYProgress.get()));
      setScale(next);
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [rawX, scrollYProgress]);

  const state = REEL_STATES[active];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="reel-title"
      className="relative"
      style={{ height: `${REEL_STATES.length * 100}vh` }}
    >
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden pt-24">
        <motion.div className="flex min-h-0 flex-1 flex-col" style={{ opacity: entryOpacity, y: entryY }}>
        <div className="flex items-start justify-between px-8 pt-[54px]">
          <h2 id="reel-title" className="label text-muted">
            HOW IT WORKS
          </h2>
          <div className="w-[228px]">
            <p className="label" aria-live="polite">
              {state.counter}
            </p>
            <div className="relative mt-[13px] h-px bg-rule">
              <motion.div className="absolute inset-0 origin-left bg-ink will-change-transform" style={{ scaleX: scrollYProgress }} />
            </div>
          </div>
        </div>

        <div ref={stageRef} className="relative min-h-0 flex-1 [contain:strict]">
          <div
            className="absolute left-0 top-1/2"
            style={{
              width: STRIP.width,
              height: STRIP.height,
              transformOrigin: "left center",
              transform: `translateY(-50%) scale(${scale}) rotate(${STRIP.tiltDeg}deg)`,
            }}
          >
            <motion.div className="will-change-transform" style={{ x: stripX }}>
              <FilmStrip />
            </motion.div>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            className={`${GRID} h-[190px] px-8`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <ReelNumeral value={state.numeral} className="text-[clamp(96px,11.111vw,160px)]" />
            <div className="pt-[28px]">
              <ReelHeading state={state} />
            </div>
            <span />
            <p className="body-copy pt-[58px]">{state.body}</p>
          </motion.div>
        </AnimatePresence>

        <div className={`${GRID} items-center px-8 pb-10 pt-6`}>
          <ol aria-hidden className="col-start-2 col-span-2 flex">
            {REEL_TICKS.map((tick, i) => (
              <li
                key={tick}
                className={`w-[170px] shrink-0 font-mono text-[16px] tracking-[0.04em] transition-colors duration-300 ${
                  active === i + 1 ? "text-ink" : "text-tick"
                }`}
              >
                {tick}
              </li>
            ))}
          </ol>
          <div className="text-right">
            {active === LAST ? (
              <Link href="/survey" className="label">
                BEGIN SURVEY ▸
              </Link>
            ) : (
              <span aria-hidden className="label">
                SCROLL ▸
              </span>
            )}
          </div>
        </div>
        </motion.div>
      </div>
    </section>
  );
}
