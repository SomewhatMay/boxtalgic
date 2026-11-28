"use client";

import Image from "next/image";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import s from "./FilmReel.module.css";
import { chapters, frames } from "./reel-data";

const RAIL = 64; // sprocket rail height, px
const GAP = 18; // frame line between exposures, px
const DWELL = 0.05; // fraction of the scroll spent resting at the start and at the end

type Layout = { vw: number; vh: number; mobile: boolean; frameW: number; frameH: number; focus: number; leader: number };

function measure(): Layout {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const mobile = vw < 768;
  const frameH = mobile ? Math.min(vh * 0.42, (vw * 0.9) / 1.5) : vh - 2 * RAIL;
  const frameW = frameH * 1.5;
  const focus = mobile ? vw / 2 : vw * 0.64; // where the "current" frame sits on screen
  const leader = Math.max(focus - frameW / 2, mobile ? 40 : 260);
  return { vw, vh, mobile, frameW, frameH, focus, leader };
}

export default function FilmReel() {
  const sectionRef = useRef<HTMLElement>(null);
  const [L, setL] = useState<Layout>({ vw: 1440, vh: 900, mobile: false, frameW: 1158, frameH: 772, focus: 922, leader: 343 });
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const update = () => setL(measure());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const pitch = L.frameW + GAP;
  const distance = (frames.length - 1) * pitch + (L.leader + L.frameW / 2 - L.focus);
  const trackW = L.leader + frames.length * pitch + L.vw;
  const sectionH = distance / (1 - 2 * DWELL) + L.vh;

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const rawX = useTransform(scrollYProgress, [DWELL, 1 - DWELL], [0, -distance], { clamp: true });
  const x = useSpring(rawX, { stiffness: 170, damping: 30, mass: 0.5 });

  useMotionValueEvent(x, "change", (v) => {
    const centre = -v + L.focus - L.leader - L.frameW / 2;
    const i = Math.min(frames.length - 1, Math.max(0, Math.round(centre / pitch)));
    if (i !== active) setActive(i);
  });

  const frame = frames[active];
  const chapter = chapters.find((c) => c.id === frame.chapter)!;
  const items = frames.filter((f) => f.item);
  const stripH = L.frameH + 2 * RAIL;
  const compact = L.vh < 780; // short laptop screens: tighten the words so step 02 fits

  return (
    <section id="how-it-works" ref={sectionRef} style={{ height: sectionH }} className={`relative ${s.viewport}`}>
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* The strip */}
        <div className="absolute inset-x-0" style={{ top: L.mobile ? 72 : (L.vh - stripH) / 2, height: stripH }}>
          <div className={`h-full ${s.weave}`}>
            <motion.div className={`relative h-full ${s.base}`} style={{ x, width: trackW }}>
              <div className={`absolute inset-x-0 top-0 ${s.railTop}`} style={{ height: RAIL }} />
              <div className={`absolute inset-x-0 bottom-0 ${s.railBottom}`} style={{ height: RAIL }} />

              {/* Leader (hidden behind the words on desktop, so only printed on mobile) */}
              <div className={`absolute flex flex-col justify-center gap-2 pl-10 ${L.mobile ? "" : "invisible"}`} style={{ left: 0, top: RAIL, width: L.leader, height: L.frameH }}>
                <span className={s.edge} style={{ color: "#efe4d2", fontSize: 15 }}>▸▸ HOW IT WORKS</span>
                <span className={s.edge}>BOXTALGIC · ROLL 01 · {frames.length} EXP.</span>
              </div>

              {frames.map((f, i) => {
                const left = L.leader + i * pitch;
                return (
                  <div key={i}>
                    <span className={`absolute ${s.edge}`} style={{ left: left + 36, top: 44, opacity: 0.7 }}>
                      {i % 2 === 0 ? "BOXTALGIC 400 · 5063" : "◂ HOME · HERE ▸"}
                    </span>
                    <div className={`absolute overflow-hidden ${s.frame} ${f.src ? "" : s.unexposed}`} style={{ left, top: RAIL, width: L.frameW, height: L.frameH }}>
                      {f.src ? (
                        <Image src={f.src} alt={f.alt} fill sizes="(max-width: 768px) 90vw, 85vw" className="object-cover" priority={i < 2} loading="eager" />
                      ) : (
                        <div className="grid h-full place-items-center">
                          <span className={s.edge} style={{ color: "#efe4d2", opacity: 0.6 }}>PHOTO TO COME · THE BOX ARRIVES</span>
                        </div>
                      )}
                      {f.leak && <div className={s.leak} />}
                    </div>
                    <span className={`absolute ${s.edge}`} style={{ left: left + L.frameW / 2 - 18, top: RAIL + L.frameH + 6 }}>
                      ▸ {i + 1}
                    </span>
                    <span className={`absolute ${s.edge}`} style={{ left: left + L.frameW / 2 + pitch / 2 - 10, top: RAIL + L.frameH + 6 }}>
                      {i + 1}A
                    </span>
                    <span className={`absolute ${s.edge}`} style={{ left: left + 36, top: RAIL + L.frameH + 6, color: "#efe4d2", opacity: 0.75 }}>
                      {f.caption}
                    </span>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>

        {/* Projector texture */}
        <div className={`pointer-events-none absolute inset-0 ${s.flicker}`} />
        <div className={`pointer-events-none absolute inset-0 ${s.grain}`} />
        <AnimatePresence>
          <motion.div
            key={chapter.id}
            className={`pointer-events-none absolute inset-0 ${s.burn}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.85, 0] }}
            transition={{ duration: 1.1, times: [0, 0.25, 1], ease: "easeOut" }}
          />
        </AnimatePresence>

        {/* Words */}
        <div
          className={`absolute ${L.mobile ? `inset-x-0 bottom-0 px-6 pb-8 pt-24 ${s.scrimMobile}` : `left-0 ${s.scrim}`}`}
          style={L.mobile ? undefined : { top: (L.vh - stripH) / 2 + RAIL, height: L.frameH, width: "58vw" }}
        >
          <div className={`flex h-full flex-col justify-center text-[#f4ebdd] ${L.mobile ? "" : "max-w-[460px] pl-14"}`}>
            <p className="label font-mono! text-[#e2a24c]">
              0{chapter.id} / 04 · {chapter.label}
            </p>
            <AnimatePresence mode="wait">
              <motion.div
                key={chapter.id}
                initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
              >
                <h2 className={`font-serif leading-[1.02] ${compact ? "mt-3 text-[clamp(34px,3.4vw,46px)]" : "mt-5 text-[clamp(40px,4.4vw,64px)]"}`}>{chapter.heading}</h2>
                <p className={`text-[#f4ebdd]/80 ${compact ? "mt-3 text-[14px] leading-[1.5]" : "mt-5 text-[16px] leading-[1.6]"}`}>{chapter.body}</p>

                {chapter.id === 2 && (
                  <ul className={`border-l border-[#f4ebdd]/15 ${compact ? "mt-4 space-y-1.5" : "mt-8 space-y-3"}`}>
                    {items.map((it) => {
                      const on = it === frame;
                      return (
                        <li key={it.item!.name} className="relative pl-5 transition-opacity duration-500" style={{ opacity: on ? 1 : 0.35 }}>
                          <span
                            className="absolute -left-px top-0 h-full w-px bg-[#e2a24c] transition-transform duration-500 origin-top"
                            style={{ transform: `scaleY(${on ? 1 : 0})` }}
                          />
                          <span className="label font-mono! text-[#e2a24c]">{it.item!.name}</span>
                          <span className={`block leading-[1.45] ${compact ? "text-[12.5px]" : "mt-1 text-[14px]"}`}>{it.item!.description}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Chapter ticks */}
            <div className={`flex gap-5 ${compact ? "mt-5" : "mt-10"}`}>
              {chapters.map((c) => (
                <span key={c.id} className="label font-mono! !text-[11px] transition-colors duration-500" style={{ color: c.id === chapter.id ? "#f4ebdd" : "rgba(244,235,221,0.3)" }}>
                  0{c.id}
                </span>
              ))}
              <span className="label font-mono! !text-[11px] ml-auto text-[#f4ebdd]/50">
                Frame {String(active + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
