"use client";

import Image from "next/image";
import { AnimatePresence, motion, useAnimationControls, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReduceMotion } from "@/lib/motionPreference";
import s from "./ProjectorReel.module.css";
import { chapters, frames } from "./reel-data";
import { useProjectorSound } from "./useProjectorSound";

const RAIL = 56; // sprocket rail height, px
const GAP = 16; // frame line between exposures, px
const DWELL = 0.04; // share of the scroll spent resting at the start and at the end
const CREAM = "#f4ebdd";
const AMBER = "#e2a24c";

type Layout = { vw: number; header: number; h: number; bandH: number; mobile: boolean; frameW: number; frameH: number; leader: number };

function measure(bandH: number): Layout {
  const vw = window.innerWidth;
  const header = (document.querySelector("header") as HTMLElement | null)?.offsetHeight ?? 0;
  const h = window.innerHeight - header; // visible height under the fixed site header
  const mobile = vw < 768;
  const room = h - bandH - 2 * RAIL - (mobile ? 32 : 56); // space left above the words
  const frameH = Math.max(120, Math.min(room, (vw * (mobile ? 0.86 : 0.5)) / 1.5));
  const frameW = frameH * 1.5;
  return { vw, header, h, bandH, mobile, frameW, frameH, leader: vw / 2 - frameW / 2 };
}

export default function ProjectorReel() {
  const sectionRef = useRef<HTMLElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const [L, setL] = useState<Layout>({ vw: 1440, header: 96, h: 804, bandH: 260, mobile: false, frameW: 720, frameH: 480, leader: 360 });
  const [active, setActive] = useState(0);
  const reduce = useReduceMotion();
  const sound = useProjectorSound();
  const slip = useAnimationControls();

  useLayoutEffect(() => {
    const update = () => setL(measure(bandRef.current?.offsetHeight ?? 260));
    update();
    const ro = new ResizeObserver(update);
    if (bandRef.current) ro.observe(bandRef.current);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const pitch = L.frameW + GAP;
  const distance = (frames.length - 1) * pitch;
  const trackW = L.leader + frames.length * pitch + L.vw;
  const stripH = L.frameH + 2 * RAIL;

  // Direct mapping: the film moves exactly with the scroll, no lag.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: [`start ${L.header}px`, "end end"] });
  const x = useTransform(scrollYProgress, [DWELL, 1 - DWELL], [0, -distance], { clamp: true });

  useMotionValueEvent(x, "change", (v) => {
    sound.onMove(v);
    const i = Math.min(frames.length - 1, Math.max(0, Math.round(-v / pitch)));
    if (i !== active) setActive(i);
  });

  const frame = frames[active];
  const chapter = chapters.find((c) => c.id === frame.chapter)!;
  const items = frames.filter((f) => f.item);

  // Frame slip + "chunk" whenever the reel moves to a new step.
  const prevChapter = useRef(chapter.id);
  useEffect(() => {
    if (prevChapter.current === chapter.id) return;
    prevChapter.current = chapter.id;
    sound.onStep();
    if (!reduce) {
      void slip.start({
        y: [0, -7, 3, 0],
        filter: ["blur(0px)", "blur(1.8px)", "blur(0.4px)", "blur(0px)"],
        transition: { duration: 0.34, times: [0, 0.3, 0.65, 1], ease: "easeOut" },
      });
    }
  }, [chapter.id, reduce, slip, sound]);

  const fade = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: { duration: reduce ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] as const },
  };

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      aria-label="How it works"
      style={{ height: distance / (1 - 2 * DWELL) + L.h }}
      className={`relative ${s.viewport}`}
    >
      <div className="sticky overflow-hidden" style={{ top: L.header, height: L.h }}>
        {/* ---------- The strip ---------- */}
        <motion.div animate={slip} className="absolute inset-x-0" style={{ top: Math.max(16, (L.h - L.bandH - stripH) / 2), height: stripH }}>
          <div className={`h-full ${reduce ? "" : s.weave}`}>
            <motion.div aria-hidden className={`relative h-full ${s.base}`} style={{ x, width: trackW, willChange: "transform" }}>
              <div className={`absolute inset-x-0 top-0 ${s.railTop}`} style={{ height: RAIL }} />
              <div className={`absolute inset-x-0 bottom-0 ${s.railBottom}`} style={{ height: RAIL }} />

              <div className="absolute flex flex-col justify-center gap-2 pl-8" style={{ left: 0, top: RAIL, width: L.leader, height: L.frameH }}>
                <span className={s.edge} style={{ color: CREAM, fontSize: 14 }}>▸▸ HOW IT WORKS</span>
                <span className={s.edge}>BOXTALGIC · ROLL 01 · {frames.length} EXP.</span>
              </div>

              {frames.map((f, i) => {
                const left = L.leader + i * pitch;
                return (
                  <div key={i}>
                    <span className={`absolute ${s.edge}`} style={{ left: left + 32, top: RAIL - 16, opacity: 0.7 }}>
                      {i % 2 === 0 ? "BOXTALGIC 400 · 5063" : "◂ HOME · HERE ▸"}
                    </span>
                    <div
                      className={`absolute overflow-hidden ${s.frame} ${f.src ? "" : s.unexposed}`}
                      style={{ left, top: RAIL, width: L.frameW, height: L.frameH }}
                    >
                      {f.src ? (
                        <Image src={f.src} alt="" fill sizes="(max-width: 768px) 90vw, 55vw" className="object-cover" loading="eager" priority={i < 2} />
                      ) : (
                        <div className="grid h-full place-items-center">
                          <span className={s.edge} style={{ color: CREAM, opacity: 0.6 }}>PHOTO TO COME · THE BOX ARRIVES</span>
                        </div>
                      )}
                      {f.leak && <div className={s.leak} />}
                    </div>
                    <span className={`absolute ${s.edge}`} style={{ left: left + 32, top: RAIL + L.frameH + 5, color: CREAM, opacity: 0.8 }}>
                      {f.caption}
                    </span>
                    {L.frameW >= 560 && (
                      <span className={`absolute ${s.edge}`} style={{ left: left + L.frameW - 70, top: RAIL + L.frameH + 5 }}>
                        ▸ {i + 1}
                      </span>
                    )}
                    <span className={`absolute ${s.edge}`} style={{ left: left + L.frameW + GAP / 2 - 8, top: RAIL + L.frameH + 5 }}>
                      {i + 1}A
                    </span>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </motion.div>

        {/* ---------- Projector texture ---------- */}
        {!reduce && <div className={`pointer-events-none absolute inset-0 ${s.flicker}`} />}
        <div className={`pointer-events-none absolute inset-0 ${s.grain} ${reduce ? s.still : ""}`} />
        {!reduce && (
          <AnimatePresence>
            <motion.div
              key={chapter.id}
              className={`pointer-events-none absolute inset-0 ${s.burn}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.75, 0] }}
              transition={{ duration: 1, times: [0, 0.2, 1], ease: "easeOut" }}
            />
          </AnimatePresence>
        )}

        {/* ---------- The words (bottom band, like the Figma) ---------- */}
        <div ref={bandRef} className="absolute inset-x-0 bottom-0 px-4 pb-6 md:px-8 md:pb-8" style={{ color: CREAM }}>
          <div className="grid items-end gap-x-10 gap-y-4 md:grid-cols-[minmax(120px,190px)_minmax(0,1fr)_minmax(0,1fr)]">
            <AnimatePresence mode="wait">
              <motion.span
                key={`n${chapter.id}`}
                {...fade}
                aria-hidden
                className="hidden font-serif leading-[0.85] md:block text-[clamp(110px,11vw,170px)]"
                style={{ color: "rgba(244,235,221,0.16)" }}
              >
                0{chapter.id}
              </motion.span>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div key={`h${chapter.id}`} {...fade}>
                <p className="label" style={{ color: AMBER }}>
                  0{chapter.id} / 04 · {chapter.label}
                </p>
                <h2 className="mt-3 font-serif text-[clamp(34px,3.6vw,56px)] leading-[1.02]">{chapter.heading}</h2>
              </motion.div>
            </AnimatePresence>

            <div className="min-h-[6.5em] text-[17px] leading-[1.6] md:text-[18px]">
              <AnimatePresence mode="wait">
                <motion.p key={`b${chapter.id}`} {...fade} className="max-w-[540px]" style={{ color: "rgba(244,235,221,0.82)" }}>
                  {chapter.body}
                </motion.p>
              </AnimatePresence>

              {chapter.id === 2 && (
                <div className="mt-4 max-w-[540px]">
                  <p className="label flex flex-wrap gap-x-4 gap-y-1">
                    {items.map((it) => (
                      <span key={it.item!.name} className="transition-colors duration-300" style={{ color: it === frame ? AMBER : "rgba(244,235,221,0.35)" }}>
                        {it.item!.name}
                      </span>
                    ))}
                  </p>
                  <AnimatePresence mode="wait">
                    <motion.p key={frame.item?.name ?? "none"} {...fade} className="mt-2" style={{ color: CREAM }}>
                      {frame.item?.description}
                    </motion.p>
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>

          {/* ticks / counter / sound */}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-4" style={{ borderColor: "rgba(244,235,221,0.14)" }}>
            {chapters.map((c) => (
              <span key={c.id} className="label transition-colors duration-300" style={{ color: c.id === chapter.id ? CREAM : "rgba(244,235,221,0.32)" }}>
                0{c.id}
                <span className="hidden lg:inline"> {c.label}</span>
              </span>
            ))}
            <span className="label ml-auto hidden md:inline" style={{ color: "rgba(244,235,221,0.55)" }}>
              Frame {String(active + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={sound.toggle}
              aria-pressed={sound.on}
              className="label border px-3 py-2 transition-colors duration-300 hover:bg-[#f4ebdd] hover:text-[#120b06]"
              style={{ borderColor: "rgba(244,235,221,0.4)" }}
            >
              {sound.on ? "♪ Sound on" : "♪ Sound off"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
