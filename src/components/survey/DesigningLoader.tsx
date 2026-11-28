"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocale, useT } from "@/components/i18n/I18nProvider";
import type { TFn } from "@/lib/i18n/translate";
import { saveAnswers, saveBox } from "@/lib/session";
import type { Box, SurveyAnswers } from "@/lib/types";

const MIN_MS = 4200;
const LINE_MS = 2000;
/** "Lights off": the page dims to black before /box, which starts black. */
const DIM_MS = 1600;
const DIM_MS_REDUCED = 350;

function statusLines(hometown: string, t: TFn) {
  const place = hometown.trim() || t("loader.placeFallback");
  return [
    t("loader.status.restaurants", { place }),
    t("loader.status.menus"),
    t("loader.status.spices"),
    t("loader.status.stamps"),
    t("loader.status.candle"),
    t("loader.status.folding"),
    t("loader.status.recipe"),
  ];
}

function isBox(v: unknown): v is Box {
  return !!v && typeof v === "object" && "place" in v && "recipe" in v;
}

export function DesigningLoader({ answers }: { answers: SurveyAnswers }) {
  const t = useT();
  const { locale } = useLocale();
  const router = useRouter();
  const lines = useMemo(() => statusLines(answers.hometown, t), [answers.hometown, t]);
  // Read at request time; a language switch mid-load must not refire the (quota-limited) pipeline.
  const localeRef = useRef(locale);
  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);
  const [line, setLine] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(false);
  const [dimming, setDimming] = useState(false);
  const reduceMotion = useReducedMotion();
  const dimMs = reduceMotion ? DIM_MS_REDUCED : DIM_MS;
  const dimMsRef = useRef(dimMs);
  useEffect(() => {
    dimMsRef.current = dimMs;
  }, [dimMs]);

  useEffect(() => {
    router.prefetch("/box");
  }, [router]);

  useEffect(() => {
    if (error || dimming) return;
    const t = setInterval(() => setLine((l) => (l + 1) % lines.length), LINE_MS);
    return () => clearInterval(t);
  }, [error, dimming, lines.length]);

  useEffect(() => {
    let cancelled = false;
    let navigate = 0;
    saveAnswers(answers);
    const minDelay = new Promise((r) => setTimeout(r, MIN_MS));
    const request = fetch("/api/design-box", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...answers, locale: localeRef.current }),
    }).then(async (res) => {
      if (!res.ok) throw new Error(`design-box ${res.status}`);
      const data: unknown = await res.json();
      if (!isBox(data)) throw new Error("design-box returned an unexpected shape");
      // Warm the 3D chunk, textures and stamp images while the loader is still up.
      void import("@/components/box/stage/assets").then(({ prefetchBoxAssets }) => prefetchBoxAssets(data)).catch(() => {});
      return data;
    });

    Promise.all([request, minDelay])
      .then(([box]) => {
        if (cancelled) return;
        saveBox(box);
        // Lights off, then go: /box opens on black, so the dim reads as one continuous move.
        setDimming(true);
        navigate = window.setTimeout(() => router.push("/box"), dimMsRef.current);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error(err);
        setError(true);
      });

    return () => {
      cancelled = true;
      clearTimeout(navigate);
    };
  }, [answers, attempt, router]);

  const retry = () => {
    setError(false);
    setLine(0);
    setAttempt((a) => a + 1);
  };

  return (
    <div className="grid w-full max-w-[1200px] items-center gap-16 md:grid-cols-[1fr_auto]">
      <div>
        <p className="label mb-8 text-muted">{t(error ? "loader.label.error" : "loader.label.designing")}</p>
        <h1 className="font-serif text-[56px] leading-[1] tracking-[-0.015em] sm:text-[80px] lg:text-[104px]">
          {error ? (
            <>
              {t("loader.error.line1")} <em className="italic">{t("loader.error.em")}</em>
              <br />
              {t("loader.error.line2")}
            </>
          ) : (
            <>
              {t("loader.title.line1")}
              <br />
              {t("loader.title.line2")}
              <em className="italic">{t("loader.title.em")}</em>
            </>
          )}
        </h1>

        <div className="mt-12 h-[60px] border-t border-rule pt-5">
          {error ? (
            <div className="flex flex-wrap items-center gap-6">
              <p className="text-muted">{t("loader.error.body")}</p>
              <button type="button" onClick={retry} className="btn">
                {t("common.retry")}
              </button>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.p
                key={dimming ? "ready" : line}
                className="label text-ink"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                {dimming ? (
                  t("loader.ready")
                ) : (
                  <>
                    <span className="me-3 text-muted">{String(line + 1).padStart(2, "0")}</span>
                    {lines[line]}
                  </>
                )}
              </motion.p>
            </AnimatePresence>
          )}
        </div>
      </div>

      <Postmark place={answers.hometown} still={error} t={t} />
      {dimming && <LightsOff ms={dimMs} reduced={!!reduceMotion} />}
    </div>
  );
}

const draw = (delay: number) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { pathLength: { duration: 1.6, delay, ease: "easeInOut" as const }, opacity: { duration: 0.2, delay } },
});

/** Lights off: a warm dim with a faint flicker, then black. Portalled so it covers the header too. */
function LightsOff({ ms, reduced }: { ms: number; reduced: boolean }) {
  const duration = ms / 1000;
  return createPortal(
    <div aria-hidden className="fixed inset-0 z-[200] cursor-wait">
      {!reduced && (
        <motion.div
          className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse at 50% 38%, #f6dfb4 0%, #d2a466 62%, #7a5530 100%)", mixBlendMode: "multiply" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.5, 0.36, 0.58, 0.6] }}
          transition={{ duration, times: [0, 0.3, 0.37, 0.55, 1], ease: "easeOut" }}
        />
      )}
      <motion.div
        className="absolute inset-0 bg-black"
        initial={{ opacity: 0 }}
        animate={{ opacity: reduced ? 1 : [0, 0.14, 0.05, 0.3, 0.22, 0.8, 1] }}
        transition={reduced ? { duration, ease: "easeOut" } : { duration, times: [0, 0.16, 0.22, 0.36, 0.42, 0.8, 1], ease: "easeIn" }}
      />
    </div>,
    document.body,
  );
}

// ---------- vignettes: small hairline drawings that draw in, hold, then undraw ----------

/** Perforated stamp edge: a rectangle whose sides are rows of small notches. */
function perforated(w: number, h: number, r = 2.6) {
  let d = `M${-w / 2} ${-h / 2}`;
  const side = (len: number, dx: number, dy: number) => {
    const n = Math.round(len / (r * 2.6));
    const gap = (len / n - 2 * r) / 2;
    for (let i = 0; i < n; i++) {
      d += ` l${dx * gap} ${dy * gap} a${r} ${r} 0 0 0 ${dx * 2 * r} ${dy * 2 * r} l${dx * gap} ${dy * gap}`;
    }
  };
  side(w, 1, 0);
  side(h, 0, 1);
  side(w, -1, 0);
  side(h, 0, -1);
  return d;
}

// Each icon fits a 64 x 64 box centred on the origin and is drawn path by path.
const ICONS: string[][] = [
  // noodle bowl with chopsticks
  ["M-26 0 L26 0 A26 24 0 0 1 -26 0 Z", "M-10 25 L10 25", "M-18 -1 q4 -7 8 0 t8 0 t8 0 t8 0", "M-2 -6 L20 -30 M6 -4 L28 -24"],
  // candle with a flame
  ["M-10 30 L-10 -2 L10 -2 L10 30", "M-18 30 L18 30", "M0 -2 L0 -9", "M0 -11 C-7 -17 -4 -24 0 -30 C4 -24 7 -17 0 -11 Z"],
  // stamp with perforated edges
  [perforated(46, 58), "M-16 -22 L16 -22 L16 22 L-16 22 Z", "M-12 14 L-4 2 L2 8 L8 0 L13 14", "M2 -12 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0"],
  // spice jar
  ["M-15 -18 L15 -18 L15 -8 L-15 -8 Z", "M-13 -8 L-13 26 Q-13 30 -9 30 L9 30 Q13 30 13 26 L13 -8", "M-13 4 L13 4 M-13 18 L13 18", "M-6 11 L6 11"],
  // steaming cup
  ["M-18 -2 L-15 24 Q-14 28 -10 28 L10 28 Q14 28 15 24 L18 -2 Z", "M17 4 C28 4 28 18 15 18", "M-26 31 L26 31", "M-6 -8 c-5 -6 5 -10 0 -17 M5 -8 c-5 -6 5 -10 0 -17"],
  // a little house
  ["M-22 30 L-22 0 L0 -22 L22 0 L22 30 Z", "M-6 30 L-6 13 L6 13 L6 30", "M10 2 L17 2 L17 9 L10 9 Z", "M10 -12 L10 -25 L16 -25 L16 -6"],
  // map pin
  ["M0 30 C-5 18 -20 6 -20 -8 A20 20 0 0 1 20 -8 C20 6 5 18 0 30 Z", "M-7 -8 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0", "M-16 31 L16 31"],
];

// Spots in the card's corners, outside the postmark ring (viewBox 440), clockwise from top-left.
const ICON_AT: [number, number][] = [[62, 64], [378, 64], [378, 376], [62, 376]];
const SQUIGGLE_AT: [number, number][] = [[20, 48], [340, 48], [340, 368], [20, 368]];
const BEAT_MS = 4200;
const FIRST_BEAT_MS = 2600;

const stroke = {
  hidden: { pathLength: 0, opacity: 0, transition: { pathLength: { duration: 1.1, ease: "easeInOut" as const }, opacity: { duration: 0.4, delay: 0.7 } } },
  shown: { pathLength: 1, opacity: 1, transition: { pathLength: { duration: 1.4, ease: "easeInOut" as const }, opacity: { duration: 0.2 } } },
};
const sequence = {
  hidden: { transition: { staggerChildren: 0.12, staggerDirection: -1 } },
  shown: { transition: { staggerChildren: 0.28 } },
};

function Vignette({ at, paths, width }: { at: [number, number]; paths: string[]; width: number }) {
  return (
    <motion.g initial="hidden" animate="shown" exit="hidden" variants={sequence}>
      <g transform={`translate(${at[0]} ${at[1]})`} strokeWidth={width}>
        {paths.map((d, i) => (
          <motion.path key={i} d={d} variants={stroke} />
        ))}
      </g>
    </motion.g>
  );
}

const SQUIGGLE = [0, 1, 2].map((i) => `M0 ${i * 12} q 10 -6 20 0 t 20 0 t 20 0 t 20 0`);

/**
 * One beat every few seconds: the cancellation squiggle moves to the next corner and a new icon
 * draws in two corners along. The outgoing pair undraws while the next draws, always in other
 * corners, so nothing overlaps and at most two drawings are fully visible.
 */
function Vignettes({ still }: { still: boolean }) {
  const reduce = useReducedMotion();
  const [beat, setBeat] = useState(-1);
  useEffect(() => {
    if (still || reduce) return;
    let interval = 0;
    const first = window.setTimeout(() => {
      setBeat((b) => b + 1);
      interval = window.setInterval(() => setBeat((b) => b + 1), BEAT_MS);
    }, FIRST_BEAT_MS);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [still, reduce]);
  if (reduce) return <Vignette at={SQUIGGLE_AT[2]} paths={SQUIGGLE} width={1} />;
  const active = beat >= 0 && !still;
  return (
    <AnimatePresence>
      {active && <Vignette key={`s${beat}`} at={SQUIGGLE_AT[beat % 4]} paths={SQUIGGLE} width={1} />}
      {active && <Vignette key={`i${beat}`} at={ICON_AT[(beat + 2) % 4]} paths={ICONS[beat % ICONS.length]} width={1.1} />}
    </AnimatePresence>
  );
}

// Monochrome postmark: a slowly rotating circular cancellation stamp around a hand-drawn box,
// on a solid paper card so the page rules never show through. Vignettes live in the card's
// corners, outside the ring, so they never cross the ring text or the headline.
function Postmark({ place, still, t }: { place: string; still: boolean; t: TFn }) {
  const ring = t("loader.postmark", { place: place.trim() || t("loader.postmarkFallback") }).toUpperCase();
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[330px] shrink-0 bg-paper md:w-[400px] md:max-w-none lg:w-[440px]" aria-hidden>
      <motion.svg
        viewBox="0 0 440 440"
        className="absolute inset-0 h-full w-full text-ink"
        animate={still ? { rotate: 0 } : { rotate: 360 }}
        transition={still ? { duration: 0.6 } : { duration: 40, repeat: Infinity, ease: "linear" }}
      >
        <defs>
          <path id="pm-ring" d="M220,220 m-138,0 a138,138 0 1,1 276,0 a138,138 0 1,1 -276,0" />
        </defs>
        <motion.circle cx="220" cy="220" r="168" fill="none" stroke="currentColor" strokeWidth="1" {...draw(0)} />
        <motion.circle cx="220" cy="220" r="118" fill="none" stroke="currentColor" strokeWidth="1" {...draw(0.3)} />
        <text className="fill-current" style={{ fontFamily: "var(--font-mono)", fontSize: 16, letterSpacing: "0.2em" }}>
          <textPath href="#pm-ring" textLength={2 * Math.PI * 138 - 8}>
            {ring.repeat(Math.max(1, Math.round(60 / ring.length)))}
          </textPath>
        </text>
      </motion.svg>

      <svg viewBox="0 0 440 440" className="absolute inset-0 h-full w-full text-ink">
        {/* Isometric box, drawn line by line, then the lid flaps settle. */}
        <g transform="translate(40 40)" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round">
          <motion.path d="M180 150 L240 175 L180 200 L120 175 Z" {...draw(0.6)} />
          <motion.path d="M120 175 L120 235 L180 260 L180 200" {...draw(1.1)} />
          <motion.path d="M180 260 L240 235 L240 175" {...draw(1.4)} />
          <motion.path
            d="M120 175 L95 150 L155 125 L180 150 M240 175 L265 150 L205 125 L180 150"
            {...draw(2)}
          />
          <motion.path d="M150 187.5 L150 247.5" strokeDasharray="3 5" {...draw(2.4)} />
        </g>
        <g fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
          <Vignettes still={still} />
        </g>
      </svg>
    </div>
  );
}