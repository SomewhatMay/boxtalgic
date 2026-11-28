"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useMotionValue, useScroll, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { REEL_FRAMES, REEL_STATES, type ReelState } from "@/lib/reel";
import { computeLayout, type ReelLayout } from "./config";
import type { ReelController } from "./FisheyeCanvas";
import { ReelCaption } from "./ReelCaption";
import { useReelInput } from "./useReelInput";

const FisheyeCanvas = dynamic(() => import("./FisheyeCanvas"), { ssr: false });

const [INTRO, ...STEPS] = REEL_STATES;
const FRAME_COUNT = REEL_FRAMES.length;
const PINNED_SCREENS = 4.5; // desktop section height in viewport heights
const CONTROL = "label inline-flex min-h-11 min-w-11 items-center px-3"; // ≥44×44 targets

/** Caption for strip frame i: the latest step whose frame is at or before it. */
function stateForFrame(index: number): ReelState {
  return [...STEPS].reverse().find((s) => s.frameIndex !== null && s.frameIndex <= index) ?? STEPS[0];
}

/** WebGL fisheye film reel. Desktop: pinned, page scroll drives the strip. Mobile: touch drag. */
export function FisheyeReel({ mobile }: { mobile: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const controller = useRef<ReelController>({ target: 0, current: 0, velocity: 0, invalidate: () => {} });
  const progress = useMotionValue(0);
  const [layout, setLayout] = useState<ReelLayout | null>(null);
  const [inView, setInView] = useState(false);
  const [mounted, setMounted] = useState(false); // lazy: canvas loads the first time the reel nears view
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(0);
  const [moved, setMoved] = useState(false);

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

  const markMoved = useCallback(() => setMoved(true), []);
  const { step, handlers } = useReelInput({
    controller,
    layout,
    sectionRef,
    scrollDriven: !mobile,
    paused,
    onFirstMove: markMoved,
  });

  // Entrance: the stage fades and rises in as the section scrolls into view.
  const { scrollYProgress: entry } = useScroll({ target: sectionRef, offset: ["start end", "start start"] });
  const entryOpacity = useTransform(entry, [0.2, 0.8], [0, 1]);
  const entryY = useTransform(entry, [0, 1], [48, 0]);

  const state = moved ? stateForFrame(active) : INTRO;
  const counter = moved ? `FRAME ${String(active + 1).padStart(2, "0")} / ${FRAME_COUNT}` : "LEADER";

  return (
    <section
      ref={sectionRef}
      aria-labelledby="reel-title"
      className="relative"
      style={mobile ? undefined : { height: `${PINNED_SCREENS * 100}vh` }}
    >
      <div className={mobile ? "flex flex-col gap-6" : "sticky top-0 flex h-screen flex-col overflow-hidden pt-24"}>
        <motion.div className="flex min-h-0 flex-1 flex-col gap-4" style={mobile ? undefined : { opacity: entryOpacity, y: entryY }}>
          <h2 id="reel-title" className={`label text-muted ${mobile ? "px-4" : "px-8 pt-6"}`}>
            HOW IT WORKS
          </h2>

          <div
            role="region"
            aria-label="Memory reel. Use the left and right arrow keys to move between frames."
            tabIndex={0}
            className={`relative touch-pan-y select-none overscroll-x-contain outline-offset-[-4px] ${mobile ? "" : "min-h-0 flex-1"}`}
            {...handlers}
          >
            <div ref={stageRef} className={mobile ? "h-[42vh]" : "h-full max-h-[56vh]"}>
              {mounted && layout && (
                <FisheyeCanvas
                  layout={layout}
                  controller={controller}
                  running={inView}
                  paused={paused}
                  mobile={mobile}
                  progress={progress}
                  onActiveChange={setActive}
                />
              )}
            </div>
          </div>

          <ReelCaption state={state} counter={counter} progress={progress} captionKey={moved ? `f${active}` : "intro"} compact={mobile} />

          <div className={`flex flex-wrap items-center justify-between gap-2 ${mobile ? "px-4" : "px-8 pb-6"}`}>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={CONTROL} onClick={() => step(-1)}>
                ← PREVIOUS
              </button>
              <button type="button" className={CONTROL} onClick={() => step(1)}>
                NEXT →
              </button>
              <button type="button" className={CONTROL} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
                {paused ? "PLAY MOTION" : "PAUSE MOTION"}
              </button>
            </div>
            <Link href="/survey" className={`${CONTROL} underline underline-offset-4`}>
              BEGIN SURVEY ▸
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Screen-reader mirror of the reel (the canvas is decorative). */}
      <ol className="sr-only">
        {STEPS.map((s) => (
          <li key={s.numeral}>
            <p>{s.label}</p>
            <p>{s.heading}</p>
            <p>{s.body}</p>
          </li>
        ))}
        {REEL_FRAMES.filter((f) => f.src && f.alt).map((f) => (
          <li key={f.src}>{f.alt}</li>
        ))}
      </ol>
    </section>
  );
}
