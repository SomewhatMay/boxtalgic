"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useT } from "@/components/i18n/I18nProvider";
import type { TFn } from "@/lib/i18n/translate";
import { saveAnswers, saveBox } from "@/lib/session";
import type { Box, SurveyAnswers } from "@/lib/types";

const MIN_MS = 4200;
const LINE_MS = 2000;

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

  useEffect(() => {
    if (error) return;
    const t = setInterval(() => setLine((l) => (l + 1) % lines.length), LINE_MS);
    return () => clearInterval(t);
  }, [error, lines.length]);

  useEffect(() => {
    let cancelled = false;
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
        router.push("/box");
      })
      .catch((err) => {
        if (cancelled) return;
        console.error(err);
        setError(true);
      });

    return () => {
      cancelled = true;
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
                key={line}
                className="label text-ink"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                <span className="me-3 text-muted">{String(line + 1).padStart(2, "0")}</span>
                {lines[line]}
              </motion.p>
            </AnimatePresence>
          )}
        </div>
      </div>

      <Postmark place={answers.hometown} still={error} t={t} />
    </div>
  );
}

const draw = (delay: number) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { pathLength: { duration: 1.6, delay, ease: "easeInOut" as const }, opacity: { duration: 0.2, delay } },
});

// Monochrome postmark: a slowly rotating circular cancellation stamp around a hand-drawn box.
function Postmark({ place, still, t }: { place: string; still: boolean; t: TFn }) {
  const ring = t("loader.postmark", { place: place.trim() || t("loader.postmarkFallback") }).toUpperCase();
  return (
    <div className="relative mx-auto h-[300px] w-[300px] md:h-[360px] md:w-[360px]" aria-hidden>
      <motion.svg
        viewBox="0 0 360 360"
        className="absolute inset-0 h-full w-full text-ink"
        animate={still ? { rotate: 0 } : { rotate: 360 }}
        transition={still ? { duration: 0.6 } : { duration: 40, repeat: Infinity, ease: "linear" }}
      >
        <defs>
          <path id="pm-ring" d="M180,180 m-138,0 a138,138 0 1,1 276,0 a138,138 0 1,1 -276,0" />
        </defs>
        <motion.circle cx="180" cy="180" r="168" fill="none" stroke="currentColor" strokeWidth="1" {...draw(0)} />
        <motion.circle cx="180" cy="180" r="118" fill="none" stroke="currentColor" strokeWidth="1" {...draw(0.3)} />
        <text className="fill-current" style={{ fontFamily: "var(--font-mono)", fontSize: 15, letterSpacing: "0.2em" }}>
          <textPath href="#pm-ring" textLength={2 * Math.PI * 138 - 8}>
            {ring.repeat(Math.max(1, Math.round(60 / ring.length)))}
          </textPath>
        </text>
      </motion.svg>

      {/* Isometric box, drawn line by line, then the lid flaps settle. */}
      <svg viewBox="0 0 360 360" className="absolute inset-0 h-full w-full text-ink">
        <g fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round">
          <motion.path d="M180 150 L240 175 L180 200 L120 175 Z" {...draw(0.6)} />
          <motion.path d="M120 175 L120 235 L180 260 L180 200" {...draw(1.1)} />
          <motion.path d="M180 260 L240 235 L240 175" {...draw(1.4)} />
          <motion.path
            d="M120 175 L95 150 L155 125 L180 150 M240 175 L265 150 L205 125 L180 150"
            {...draw(2)}
          />
          <motion.path d="M150 187.5 L150 247.5" strokeDasharray="3 5" {...draw(2.4)} />
        </g>
        {/* Wavy cancellation lines. */}
        <g fill="none" stroke="currentColor" strokeWidth="1">
          {[0, 1, 2].map((i) => (
            <motion.path
              key={i}
              d={`M248 ${292 + i * 12} q 10 -6 20 0 t 20 0 t 20 0 t 20 0 t 20 0`}
              {...draw(2.6 + i * 0.2)}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
