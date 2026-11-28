"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mockBox } from "@/lib/mockBox";
import { loadBox, saveBox } from "@/lib/session";
import type { Box } from "@/lib/types";
import { FocusPanel } from "./FocusPanel";
import { useLocale, useT } from "@/components/i18n/I18nProvider";
import { buildItems } from "./helpers";
import Scene from "./Scene";
import { BoxLoading } from "./BoxLoading";
import { SiteHeader } from "@/components/site/SiteHeader";

// Rendered client-only (see BoxClient), so sessionStorage is safe to read during init.
export default function BoxReveal() {
  const t = useT();
  const { dir } = useLocale();
  const [box, setBox] = useState(() => loadBox() ?? mockBox);
  const changeBox = useCallback((b: Box) => {
    setBox(b); // recipe/candle swaps from FocusPanel
    saveBox(b);
  }, []);
  const items = useMemo(() => buildItems(box, t), [box, t]);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [run, setRun] = useState(0); // bump to replay the opening
  const [revealed, setRevealed] = useState(false);
  const [ready, setReady] = useState(false);
  const [opened, setOpened] = useState(false);
  const [progress, setProgress] = useState(0);
  const onReady = useCallback(() => setReady(true), []);
  const onProgress = useCallback((p: number) => setProgress(Math.round(p * 100) / 100), []);
  const open = useCallback(() => { if (ready) setOpened(true); }, [ready]);
  const labels = useRef<HTMLDivElement>(null);

  const focusedIndex = items.findIndex((i) => i.id === focusedId);
  const focused = focusedIndex >= 0 ? items[focusedIndex] : null;
  const clear = useCallback(() => setFocusedId(null), []);

  const onDone = useCallback(() => setRevealed(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!opened && (e.key === "Enter" || e.key === " ") && (e.target === document.body || e.target === document.documentElement)) {
        e.preventDefault();
        open();
      }
      if (e.key === "Escape") setFocusedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opened, open]);

  const inFocus = focused !== null;
  const tone = `transition-colors duration-700 ${inFocus ? "text-ink/70" : "text-ink"}`;

  return (
    <main className={`fixed inset-0 overflow-hidden bg-black font-sans ${opened ? "" : "z-[60]"}`}>
      <div className="absolute inset-0">
        <Scene key={run} ready={ready} opened={opened} onReady={onReady} onProgress={onProgress} onOpen={open} onDone={onDone} labels={labels} box={box} items={items} focusedId={focusedId} onSelect={setFocusedId} onClear={clear} />
      </div>

      <div ref={labels} className="pointer-events-none absolute inset-0 z-10 overflow-hidden" />

      {/* Loading veil (first run only): hides the warm-up frames, then crossfades to the glowing box. */}
      <AnimatePresence>
        {run === 0 && !ready && (
          <motion.div key="veil" aria-busy="true" className="absolute inset-0 z-[12] bg-black"
            initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.9, ease: "easeInOut" } }}>
            <BoxLoading progress={progress} />
          </motion.div>
        )}
      </AnimatePresence>

      {!opened && <button type="button" onClick={open} disabled={!ready}
        className={`label absolute left-1/2 top-[76%] z-20 -translate-x-1/2 cursor-pointer whitespace-nowrap px-5 py-3 text-[#efcc98] transition-opacity duration-700 ${ready ? "opacity-100 delay-500" : "opacity-0"}`}>
        {t("box.tapToOpen")}
      </button>}

      {/* bloom flash: mounted (transparent) from the start so its layer exists before the click */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={opened ? { opacity: [0, 0.92, 0.6, 0] } : { opacity: 0 }}
        transition={opened ? { duration: 1.9, times: [0, 0.16, 0.42, 1], ease: "easeOut" } : { duration: 0 }}
        className="pointer-events-none absolute inset-0 z-[15] will-change-[opacity]"
        style={{ background: "radial-gradient(ellipse at 50% 52%, #fffaf0 0%, #fff1cf 32%, rgba(255,236,196,0.72) 70%, rgba(246,245,242,0.5) 100%)" }}
      />
      {opened && <>
      {/* header */}
      {/* On desktop the focus panel fills the right edge where MENU sits, so the bar steps aside while an item is open. */}
      <div className={`${tone} transition-opacity duration-500 ${inFocus ? "md:pointer-events-none md:opacity-0" : ""}`} aria-hidden={inFocus || undefined}>
        <SiteHeader compact />
      </div>

      {/* summary + hint */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: inFocus ? 0 : 1, y: 0 }}
        transition={{ duration: 0.9, delay: inFocus ? 0 : 1.1 }}
        className="pointer-events-none absolute bottom-0 start-0 z-20 max-w-[460px] px-8 sm:max-w-[min(460px,36vw)] pb-[50px] sm:pb-8"
      >
        <p className="label mb-3 text-ink/70">{t("box.header", { place: box.place })}</p>
        <p className="hidden font-serif text-[22px] italic leading-snug text-ink/85 sm:block md:text-[26px]">{box.summary}</p>
        <div className="mt-4 flex items-center gap-5">
          <motion.span animate={{ opacity: revealed ? 1 : 0 }} transition={{ duration: 0.8 }} className="label text-muted">
            {t("box.tapToLook")}
          </motion.span>
          <button
            onClick={() => {
              setFocusedId(null);
              setReady(false);
              setOpened(false);
              setRevealed(false);
              setRun((r) => r + 1);
            }}
            className={`label pointer-events-auto text-muted underline-offset-4 hover:text-ink hover:underline ${inFocus ? "pointer-events-none" : ""}`}
          >
            {t("box.replay")}
          </button>
        </div>
      </motion.div>

      {/* continue */}
      <AnimatePresence>
        {!inFocus && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: 1.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            className="fixed bottom-8 end-8 z-20"
          >
            <Link href="/checkout" className="btn bg-paper">
              {t("common.continue")} {dir === "rtl" ? "←" : "→"}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      </>}
      {/* focus detail */}
      <AnimatePresence>
        {focused && <FocusPanel box={box} item={focused} index={focusedIndex} total={items.length} onClose={clear} onChange={changeBox} />}
      </AnimatePresence>
    </main>
  );
}
