"use client";

import { AnimatePresence, motion, useAnimate } from "framer-motion";
import { useEffect, useLayoutEffect, useRef } from "react";
import { HometownPanel } from "./HometownPanel";
import { pad, type Question } from "./questions";
import type { HometownGeo } from "./useHometownGeo";

type Props = {
  question: Question;
  index: number;
  total: number;
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
  isLast: boolean;
  /** Hometown step only: the map beside the question. Enter locates first, then advances. */
  geo?: HometownGeo;
};

export function QuestionStep({ question, index, total, value, onChange, onNext, onBack, isLast, geo }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [scope, animate] = useAnimate();

  // Autofocus each step; cursor at end so Back lands you where you left off.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const t = setTimeout(() => {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }, 50);
    return () => clearTimeout(t);
  }, []);

  // Auto-grow the textarea to its content.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  // A map pick fills the input; hand focus back so the next Enter advances.
  const focusTick = geo?.focusTick ?? 0;
  useEffect(() => {
    const el = ref.current;
    if (!focusTick || !el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [focusTick]);

  const tryNext = () => {
    if (!value.trim()) {
      animate(scope.current, { x: [0, -12, 10, -6, 4, 0] }, { duration: 0.42, ease: "easeInOut" });
      ref.current?.focus();
      return;
    }
    onNext();
  };

  const header = (
    <>
      <p className="label text-muted mb-8">
        Question {pad(index + 1)} <span className="text-rule">/</span> {pad(total)}
      </p>

      <h1 className="font-serif text-[44px] leading-[1.05] tracking-[-0.01em] sm:text-[56px] lg:text-[64px]">
        {question.lead}
        <em className="italic">{question.em}</em>
        {question.tail}
      </h1>
    </>
  );

  const input = (
      <div ref={scope} className="mt-14">
        <textarea
          ref={ref}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              if (geo) geo.submit(value, tryNext);
              else tryNext();
            }
          }}
          placeholder={question.placeholder}
          aria-label={`${question.lead}${question.em}${question.tail}`}
          className={`block w-full resize-none overflow-hidden border-0 border-b border-rule bg-transparent pb-4 font-sans text-[22px] font-light leading-[1.5] text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-ink sm:text-[26px] ${
            question.long ? "min-h-[140px]" : ""
          }`}
        />
        {geo ? (
          <HometownHint geo={geo} value={value} />
        ) : (
          <p className="label mt-4 text-muted">
            Enter <span aria-hidden>↵</span> to continue <span className="mx-2 text-rule">·</span> Shift + Enter for a
            new line
          </p>
        )}
      </div>
  );

  const actions = (
      <div className="mt-16 flex items-center gap-4">
        <button type="button" onClick={onBack} className="btn border-rule text-muted hover:border-ink">
          ← Back
        </button>
        <motion.button type="button" onClick={tryNext} whileTap={{ scale: 0.98 }} className="btn">
          {isLast ? "Design my box" : "Continue"} →
        </motion.button>
      </div>
  );

  if (!geo)
    return (
      <div className="w-full max-w-[960px]">
        {header}
        {input}
        {actions}
      </div>
    );

  // Desktop: question left, map right. Mobile: map sits between the input and the buttons.
  return (
    <div className="mx-auto grid w-full max-w-[1280px] gap-x-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center">
      <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
        {header}
        {input}
      </div>
      <div className="mt-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
        <HometownPanel geo={geo} />
      </div>
      <div className="lg:col-start-1 lg:row-start-2 lg:self-start">{actions}</div>
    </div>
  );
}

function HometownHint({ geo, value }: { geo: HometownGeo; value: string }) {
  const text = value.trim();
  const failed = geo.status === "failed" && text === geo.settled;
  const willLocate = !!text && text !== geo.settled;
  const key = failed ? "failed" : geo.status === "locating" ? "locating" : willLocate ? "locate" : "continue";
  return (
    <div className="label mt-4 min-h-[15px] text-muted">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={key}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
        >
          {failed ? (
            <>
              <span className="text-ink">Couldn&rsquo;t find that</span> — you can still continue{" "}
              <span aria-hidden>↵</span>
            </>
          ) : key === "locating" ? (
            "Locating…"
          ) : willLocate ? (
            <>
              Enter <span aria-hidden>↵</span> to find it on the map <span className="mx-2 text-rule">·</span> or click
              the map
            </>
          ) : (
            <>
              Enter <span aria-hidden>↵</span> to continue
              {!text && (
                <>
                  <span className="mx-2 text-rule">·</span> or click the map
                </>
              )}
            </>
          )}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
