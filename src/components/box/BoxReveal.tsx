"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mockBox } from "@/lib/mockBox";
import { loadBox, saveBox } from "@/lib/session";
import type { Box } from "@/lib/types";
import { FocusPanel } from "./FocusPanel";
import { fontVars } from "./fontVars";
import { buildItems, revealDoneAt } from "./helpers";
import Scene from "./Scene";

// Rendered client-only (see BoxClient), so sessionStorage is safe to read during init.
export default function BoxReveal() {
  const [box, setBox] = useState(() => loadBox() ?? mockBox);
  const changeBox = useCallback((b: Box) => {
    setBox(b); // recipe/candle swaps from FocusPanel
    saveBox(b);
  }, []);
  const items = useMemo(() => buildItems(box), [box]);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [run, setRun] = useState(0); // bump to replay the opening
  const [revealed, setRevealed] = useState(false);
  const labels = useRef<HTMLDivElement>(null);

  const focusedIndex = items.findIndex((i) => i.id === focusedId);
  const focused = focusedIndex >= 0 ? items[focusedIndex] : null;
  const clear = useCallback(() => setFocusedId(null), []);

  useEffect(() => {
    setRevealed(false);
    const t = setTimeout(() => setRevealed(true), revealDoneAt(items.length) * 1000);
    return () => clearTimeout(t);
  }, [run, items.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFocusedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const dark = focused !== null;
  const tone = `transition-colors duration-700 ${dark ? "text-paper" : "text-ink"}`;

  return (
    <main className="fixed inset-0 overflow-hidden bg-linen" style={fontVars}>
      <div className="absolute inset-0">
        <Scene key={run} labels={labels} box={box} items={items} focusedId={focusedId} onSelect={setFocusedId} onClear={clear} />
      </div>

      <div ref={labels} className="pointer-events-none absolute inset-0 z-10 overflow-hidden" />

      {/* header */}
      <header className={`pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-start gap-2 px-8 pt-7 sm:flex-row sm:justify-between ${tone}`}>
        <Link href="/" className="pointer-events-auto font-serif text-[30px] leading-none">
          boxtalgic
        </Link>
        <motion.p
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: dark ? 0 : 1, y: 0 }}
          transition={{ duration: 0.8, delay: dark ? 0 : 0.3 }}
          className="label sm:pt-2 sm:text-right"
        >
          Your box · {box.place}
        </motion.p>
      </header>

      {/* summary + hint */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: dark ? 0 : 1, y: 0 }}
        transition={{ duration: 0.9, delay: dark ? 0 : 0.6 }}
        className="pointer-events-none absolute bottom-0 left-0 z-20 max-w-[460px] px-8 pb-[50px] sm:pb-8"
      >
        <p className="hidden font-serif text-[22px] italic leading-snug text-ink/85 sm:block md:text-[26px]">{box.summary}</p>
        <div className="mt-4 flex items-center gap-5">
          <motion.span animate={{ opacity: revealed ? 1 : 0 }} transition={{ duration: 0.8 }} className="label text-muted">
            Tap to look closer
          </motion.span>
          <button
            onClick={() => {
              setFocusedId(null);
              setRun((r) => r + 1);
            }}
            className={`label pointer-events-auto hidden text-muted underline-offset-4 sm:inline hover:text-ink hover:underline ${dark ? "pointer-events-none" : ""}`}
          >
            Replay
          </button>
        </div>
      </motion.div>

      {/* continue */}
      <AnimatePresence>
        {!dark && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.4 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            className="fixed bottom-8 right-8 z-20"
          >
            <Link href="/checkout" className="btn bg-paper">
              Continue →
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* focus detail */}
      <AnimatePresence>
        {focused && <FocusPanel box={box} item={focused} index={focusedIndex} total={items.length} onClose={clear} onChange={changeBox} />}
      </AnimatePresence>
    </main>
  );
}
