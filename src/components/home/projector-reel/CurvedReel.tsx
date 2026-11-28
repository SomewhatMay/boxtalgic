"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { computeLayout, type ReelLayout } from "@/components/home/fisheye-reel/config";
import type { ReelController } from "@/components/home/fisheye-reel/FisheyeCanvas";
import { preloadPhotos } from "@/components/home/fisheye-reel/textures";
import { useReelInput } from "@/components/home/fisheye-reel/useReelInput";
import { useT } from "@/components/i18n/I18nProvider";
import type { ReelFrame as GLFrame } from "@/lib/reel";
import { useReduceMotion } from "@/lib/motionPreference";
import { chapters, closing, frames } from "./reel-data";
import { useProjectorSound } from "./useProjectorSound";

// The curved ("fishbowl") film loop is the team's WebGL reel (components/home/fisheye-reel).
// Here the page scroll drives it directly: one scroll position -> one film position -> one caption,
// so the photos and the words can never drift apart.
const loadCanvas = () => import("@/components/home/fisheye-reel/FisheyeCanvas");
const FisheyeCanvas = dynamic(loadCanvas, { ssr: false });

const GL_FRAMES: readonly GLFrame[] = frames.map((f) => ({ slotLabel: "", src: f.src, alt: f.alt, lightLeak: f.leak }));
const SCREENS_PER_FRAME = 0.5; // scroll length per photo, in screen heights
const OUTRO_SCREENS = 1; // extra scroll at the end where "Curate your box" slides in
const REEL_END = (frames.length * SCREENS_PER_FRAME) / (frames.length * SCREENS_PER_FRAME + OUTRO_SCREENS);
const SMOOTH = 0.22; // per-frame easing toward the scroll position: smooths wheel notches without visible lag

export default function CurvedReel() {
  const t = useT();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const controller = useRef<ReelController>({ target: 0, current: 0, velocity: 0, invalidate: () => {} });
  const [layout, setLayout] = useState<ReelLayout | null>(null);
  const [inView, setInView] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [active, setActive] = useState(0);
  const reduce = useReduceMotion();
  const pinned = !mobile && !reduce;
  const sound = useProjectorSound(!reduce);

  // Preload as soon as the homepage mounts: the photos download + decode and the 3D chunk loads
  // while the visitor reads the hero, so the reel is ready (no lag) by the time they scroll to it.
  useEffect(() => {
    preloadPhotos(frames.map((f) => f.src));
    void loadCanvas();
  }, []);

  useEffect(() => {
    const check = () => setMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    // A layout change rebuilds the whole WebGL reel, so ignore sub-pixel jitter and only react to
    // real size changes (window resize, rotation).
    let last = "";
    const ro = new ResizeObserver(([e]) => {
      const width = Math.round(e.contentRect.width);
      const height = Math.round(e.contentRect.height);
      const key = `${width}x${height}`;
      if (width > 0 && height > 0 && key !== last) {
        last = key;
        setLayout(computeLayout(width, height, frames.length));
      }
    });
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "50% 0px" });
    io.observe(section);
    return () => io.disconnect();
  }, []);

  // Arriving from another page via /#how-it-works: the browser jumps before the page has its full
  // height, so re-aim at the reel once it's laid out.
  useEffect(() => {
    if (window.location.hash !== "#how-it-works") return;
    const aim = () => sectionRef.current && window.scrollTo(0, sectionRef.current.offsetTop);
    const r = requestAnimationFrame(aim);
    const t = setTimeout(aim, 350);
    return () => {
      cancelAnimationFrame(r);
      clearTimeout(t);
    };
  }, []);

  // Page scroll through the pinned section (0 → 1).
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  // Desktop: scroll position drives the film directly (no snapping, no delayed caption switch).
  useEffect(() => {
    if (!pinned || !layout || !inView) return;
    const c = controller.current;
    const length = layout.span * (frames.length - 1);
    let shown = Math.min(1, scrollYProgress.get() / REEL_END) * length;
    let raf = 0;
    // Runs only while the film is catching up with the scroll position; stops once settled and
    // restarts on the next scroll (an always-on loop kept the canvas redrawing at 60fps when idle).
    const tick = () => {
      raf = 0;
      const goal = Math.min(1, scrollYProgress.get() / REEL_END) * length;
      shown += (goal - shown) * SMOOTH;
      const settled = Math.abs(goal - shown) < 0.5;
      if (settled) shown = goal;
      c.target = shown;
      c.current = shown;
      c.invalidate();
      sound.onMove(shown);
      const i = Math.min(frames.length - 1, Math.max(0, Math.round(shown / layout.span)));
      setActive((prev) => (prev === i ? prev : i));
      if (!settled) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    wake();
    const unsubscribe = scrollYProgress.on("change", wake);
    return () => {
      unsubscribe();
      cancelAnimationFrame(raf);
    };
  }, [pinned, layout, inView, scrollYProgress, sound]);

  // Mobile / reduced motion: swipe, drag or arrow keys (the team's input hook).
  const noop = useCallback(() => {}, []);
  const { handlers } = useReelInput({ controller, layout, sectionRef, scrollDriven: false, paused: reduce, onFirstMove: noop });

  const chapter = chapters.find((c) => c.id === frames[active].chapter)!;
  const prevChapter = useRef(chapter.id);
  useEffect(() => {
    if (prevChapter.current !== chapter.id) sound.onStep();
    prevChapter.current = chapter.id;
  }, [chapter.id, sound]);

  // Outro: the step text slides out left, "Curate your box" slides in from the right.
  const outro = useTransform(scrollYProgress, [REEL_END, 1], [0, 1], { clamp: true });
  const textX = useTransform(outro, [0, 0.6], ["0vw", "-30vw"]);
  const textOpacity = useTransform(outro, [0, 0.45], [1, 0]);
  const ctaX = useTransform(outro, [0.25, 0.9], ["45vw", "0vw"]);
  const ctaOpacity = useTransform(outro, [0.25, 0.75], [0, 1]);
  const ctaEvents = useTransform(outro, (v) => (v > 0.6 ? "auto" : "none"));

  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: reduce ? 0 : 0.2 } };

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      aria-labelledby="hiw-heading"
      className="relative"
      style={pinned ? { height: `${(frames.length * SCREENS_PER_FRAME + OUTRO_SCREENS) * 100 + 100}vh` } : undefined}
    >
      <div className={pinned ? "sticky top-0 flex h-screen flex-col overflow-hidden pt-24" : "flex flex-col gap-8 py-8"}>
        {/* The curved film loop */}
        <div
          role="region"
          aria-label={t("site.reel.photos")}
          tabIndex={pinned ? -1 : 0}
          className={`relative w-full touch-pan-y select-none outline-offset-[-4px] ${pinned ? "min-h-0 flex-1" : ""}`}
          {...(pinned ? {} : handlers)}
        >
          <div ref={stageRef} className={pinned ? "h-full" : "h-[46vh]"}>
            {layout && (
              <FisheyeCanvas
                layout={layout}
                frames={GL_FRAMES}
                controller={controller}
                running={inView}
                flat={reduce}
                onActiveChange={pinned ? noop : setActive}
              />
            )}
          </div>
        </div>

        {/* One heading + one line; then the closing call to action */}
        <div className="relative px-4 pb-12 pt-4 text-center md:px-8">
          {/* All captions share one grid cell; invisible copies of every chapter hold it at the tallest
              caption's height. Otherwise a 1-line vs 2-line caption resized the canvas above, and each
              resize rebuilt the whole WebGL reel (a ~170ms freeze at every step change). */}
          <motion.div className="grid" style={pinned ? { x: textX, opacity: textOpacity } : undefined}>
            {chapters.map((c) => (
              <div key={c.id} aria-hidden className="invisible [grid-area:1/1]">
                <p className="font-serif text-[clamp(36px,4vw,56px)] leading-[1.05]">
                  {c.id}. {t(c.headingKey)}
                </p>
                <p className="mx-auto mt-3 max-w-[640px] font-mono text-[18px] leading-[1.5]">{t(c.lineKey)}</p>
              </div>
            ))}
            <AnimatePresence mode="wait">
              <motion.div key={chapter.id} className="[grid-area:1/1]" {...fade}>
                <h2 id="hiw-heading" className="font-serif text-[clamp(36px,4vw,56px)] leading-[1.05]">
                  {chapter.id}. {t(chapter.headingKey)}
                </h2>
                <p className="mx-auto mt-3 max-w-[640px] font-mono text-[18px] leading-[1.5] text-ink/80">{t(chapter.lineKey)}</p>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <motion.div
            className={pinned ? "absolute inset-x-0 top-4 flex flex-col items-center gap-6" : "mt-12 flex flex-col items-center gap-6"}
            style={pinned ? { x: ctaX, opacity: ctaOpacity, pointerEvents: ctaEvents } : undefined}
          >
            <p className="font-serif text-[clamp(36px,4vw,56px)] leading-[1.05]">{t(closing.headingKey)}</p>
            <Link href={closing.href} className="btn">
              {t(closing.ctaKey)}&nbsp;<span aria-hidden className="inline-block rtl:-scale-x-100">▸</span>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Screen-reader version (the canvas is decorative) */}
      <ol className="sr-only">
        {chapters.map((c) => (
          <li key={c.id}>
            {c.id}. {t(c.headingKey)} {t(c.lineKey)}
          </li>
        ))}
      </ol>
    </section>
  );
}
