import Image from "next/image";
import { memo } from "react";
import { SITE_NAME } from "@/components/site/nav";
import { REEL_FRAMES, STRIP } from "@/lib/reel";
import { FilmFrame } from "./FilmFrame";

// Figma "Film / Reel strip" (46:94), laid out in Figma px (6640 × 488).
const PERF_FIRST_X = 14;
const PERF_TOP_ROW_START_X = 314; // the curled leader has no top perforations before this
// One 22×30 hole (rounded, soft inset shadow) per 60px tile (the perforation pitch), repeated along x.
const PERF_TILE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='30'><defs><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='rgba(0,0,0,0.22)'/><stop offset='0.17' stop-color='rgba(0,0,0,0)'/></linearGradient></defs><rect width='22' height='30' rx='4' fill='white'/><rect width='22' height='30' rx='4' fill='url(%23s)'/></svg>\")";

const EDGE = "absolute font-mono whitespace-nowrap";

/** Static strip artwork; memoised so scroll-driven state never re-renders it. */
export const FilmStrip = memo(function FilmStrip() {
  return (
    <div aria-hidden className="relative" style={{ width: STRIP.width, height: STRIP.height }}>
      <div className="absolute" style={{ inset: "-4.1% -0.72% -15.57% -0.72%" }}>
        <Image src="/reel/film-strip.svg" alt="" fill unoptimized priority className="max-w-none" />
      </div>

      {REEL_FRAMES.map((frame, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            left: STRIP.framesLeft + i * STRIP.framePitch,
            top: STRIP.framesTop,
            width: STRIP.frameWidth,
            height: STRIP.frameHeight,
          }}
        >
          <FilmFrame frame={frame} className="size-full" hoverReveal={false} />
        </div>
      ))}

      <PerforationRow x={PERF_TOP_ROW_START_X} y={12} />
      <PerforationRow x={PERF_FIRST_X} y={446} />

      {REEL_FRAMES.map((_, i) => {
        const base = i * STRIP.framePitch;
        const even = i % 2 === 0;
        return (
          <div key={i}>
            <span className={`${EDGE} text-[10px] tracking-[0.1em] text-film-amber/90`} style={{ left: 872 + base, top: 430 }}>
              ▸
            </span>
            <span className={`${EDGE} font-bold text-[10px] tracking-[0.1em] text-film-amber/90`} style={{ left: 900 + base, top: 430 }}>
              {i + 1}
            </span>
            <span className={`${EDGE} font-bold text-[10px] tracking-[0.1em] text-film-amber/90`} style={{ left: 1182 + base, top: 430 }}>
              {i + 1}A
            </span>
            <span
              className={`${EDGE} text-[9px] tracking-[0.1em] ${even ? "text-film-amber/75" : "text-film-amber/60"}`}
              style={{ left: 680 + base + (even ? 0 : 260), top: 46 }}
            >
              {even ? `${SITE_NAME} 400 · 5063` : "◂ HOME · HERE ▸"}
            </span>
          </div>
        );
      })}

      <span className={`${EDGE} whitespace-pre text-[18px] tracking-[0.1em] text-film-cream/90`} style={{ left: 340, top: 150 }}>
        {"▸▸  HOW IT WORKS"}
      </span>
      <span className={`${EDGE} text-[10px] tracking-[0.1em] text-film-amber/80`} style={{ left: 340, top: 184 }}>
        {SITE_NAME} · ROLL 01 · 10 EXP.
      </span>
      <span className={`${EDGE} text-[10px] tracking-[0.1em] text-film-cream/55`} style={{ left: 340, top: 330 }}>
        — START —
      </span>

      <div className="absolute inset-0 mix-blend-screen">
        <Image src="/reel/film-gloss.svg" alt="" fill unoptimized className="max-w-none" />
      </div>
    </div>
  );
});

function PerforationRow({ x, y }: { x: number; y: number }) {
  return (
    <div
      className="absolute h-[30px]"
      style={{ left: x, top: y, width: STRIP.width - x, backgroundImage: PERF_TILE, backgroundRepeat: "repeat-x" }}
    />
  );
}
