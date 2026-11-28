"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { REEL_FRAMES, REEL_STATES, type ReelFrame } from "@/lib/reel";
import { computeLayout, type ReelLayout } from "./config";
import type { ReelController } from "./FisheyeCanvas";
import { ReelCaption } from "./ReelCaption";
import { useReelInput } from "./useReelInput";

const FisheyeCanvas = dynamic(() => import("./FisheyeCanvas"), { ssr: false });

// One reel frame per captioned step (the leader/intro state has no frame).
const STEPS = REEL_STATES.filter((s) => s.frameIndex !== null);
const LOOP_FRAMES: readonly ReelFrame[] = STEPS.map((s) => REEL_FRAMES[s.frameIndex as number]);
const FRAME_COUNT = STEPS.length;
const PINNED_SCREENS = 4; // desktop section height in viewport heights
const CONTROL = "label inline-flex min-h-11 min-w-11 items-center px-3"; // ≥44×44 targets
const PROGRESS_SPRING = { stiffness: 120, damping: 24 } as const;
const pad = (n: number) => String(n).padStart(2, "0");
// Explicit resting style: framer leaves the entrance's inline opacity behind if style becomes undefined
// (e.g. switching to reduced motion after hydration), which would hide the reel.
const RESTING = { opacity: 1, y: 0 } as const;

type Props = {
  mobile: boolean;
  /** OS / site reduced motion: flat row, no scroll pinning, PREVIOUS / NEXT only. */
  reduceMotion?: boolean;
};

/** WebGL film loop. Desktop: pinned, page scroll turns the loop. Mobile: touch drag. */
export function FisheyeReel({ mobile, reduceMotion = false }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const controller = useRef<ReelController>({ target: 0, current: 0, velocity: 0, invalidate: () => {} });
  const [layout, setLayout] = useState<ReelLayout | null>(null);
  const [inView, setInView] = useState(false);
  const [mounted, setMounted] = useState(false); // lazy: canvas loads the first time the reel nears view
  const [userPaused, setUserPaused] = useState(false);
  const [active, setActive] = useState(0);
  const flat = userPaused || reduceMotion;
  const pinned = !mobile && !reduceMotion;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setLayout(computeLayout(width, height, FRAME_COUNT));
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setMounted(true);
      },
      { rootMargin: "50% 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const noop = useCallback(() => {}, []);
  const { step, handlers } = useReelInput({
    controller,
    layout,
    sectionRef,
    scrollDriven: pinned,
    paused: flat,
    onFirstMove: noop,
  });

  // Progress = (activeIndex + 1) / FRAME_COUNT, eased. Changes only when the frame changes.
  const progress = useSpring((active + 1) / FRAME_COUNT, PROGRESS_SPRING);
  useEffect(() => {
    if (reduceMotion) progress.jump((active + 1) / FRAME_COUNT);
    else progress.set((active + 1) / FRAME_COUNT);
  }, [active, progress, reduceMotion]);

  // Entrance: the stage fades and rises in as the section scrolls into view.
  const { scrollYProgress: entry } = useScroll({ target: sectionRef, offset: ["start end", "start start"] });
  const entryOpacity = useTransform(entry, [0.2, 0.8], [0, 1]);
  const entryY = useTransform(entry, [0, 1], [48, 0]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="reel-title"
      className="relative"
      style={pinned ? { height: `${PINNED_SCREENS * 100}vh` } : undefined}
    >
      <div className={pinned ? "sticky top-0 flex h-screen flex-col overflow-hidden pt-24" : "flex flex-col gap-6"}>
        <motion.div className="flex min-h-0 flex-1 flex-col gap-4" style={pinned ? { opacity: entryOpacity, y: entryY } : RESTING}>
          <h2 id="reel-title" className={`label text-muted ${mobile ? "px-4" : "px-8 pt-6"}`}>
            HOW IT WORKS
          </h2>

          {/* Full viewport width: the loop runs off both screen edges. */}
          <div
            role="region"
            aria-label="Memory reel. Use the left and right arrow keys to move between frames."
            tabIndex={0}
            className={`relative w-full touch-pan-y select-none overscroll-x-contain outline-offset-[-4px] ${pinned ? "min-h-0 flex-1" : ""}`}
            {...handlers}
          >
            <div ref={stageRef} className={pinned ? "h-full max-h-[56vh]" : mobile ? "h-[42vh]" : "h-[52vh]"}>
              {mounted && layout && (
                <FisheyeCanvas
                  layout={layout}
                  frames={LOOP_FRAMES}
                  controller={controller}
                  running={inView}
                  flat={flat}
                  onActiveChange={setActive}
                />
              )}
            </div>
          </div>

          <ReelCaption
            state={STEPS[active]}
            activeIndex={active}
            counter={`FRAME ${pad(active + 1)} / ${pad(FRAME_COUNT)}`}
            progress={progress}
            compact={mobile}
          />

          <div className={`flex flex-wrap items-center justify-between gap-2 ${mobile ? "px-4" : "px-8 pb-6"}`}>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={CONTROL} onClick={() => step(-1)}>
                ← PREVIOUS
              </button>
              <button type="button" className={CONTROL} onClick={() => step(1)}>
                NEXT →
              </button>
              {!reduceMotion && (
                <button type="button" className={CONTROL} aria-pressed={userPaused} onClick={() => setUserPaused((p) => !p)}>
                  {userPaused ? "PLAY MOTION" : "PAUSE MOTION"}
                </button>
              )}
            </div>
            <Link href="/survey" className={`${CONTROL} underline underline-offset-4`}>
              BEGIN SURVEY ▸
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Screen-reader mirror of the reel (the canvas is decorative). */}
      <ol className="sr-only">
        {STEPS.map((s, i) => (
          <li key={s.numeral}>
            {LOOP_FRAMES[i].alt && <p>{LOOP_FRAMES[i].alt}</p>}
            <p>{s.label}</p>
            <p>{s.heading}</p>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
