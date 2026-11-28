"use client";

import { AnimatePresence, motion, useAnimate } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { DictationButton, DictationStatus } from "@/components/dictation/DictationButton";
import { useDictation } from "@/components/dictation/useDictation";
import { useLocale, useT } from "@/components/i18n/I18nProvider";
import type { TFn } from "@/lib/i18n/translate";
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
  const t = useT();
  const { locale, dir } = useLocale();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [scope, animate] = useAnimate();

  const focusEnd = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  // Dictated text lands in the same answer; when it ends, it behaves exactly as if typed.
  const dictation = useDictation({ locale, value, onChange, onEnd: focusEnd });

  // Autofocus each step; cursor at end so Back lands you where you left off.
  useEffect(() => {
    const id = setTimeout(focusEnd, 50);
    return () => clearTimeout(id);
  }, [focusEnd]);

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
    if (focusTick) focusEnd();
  }, [focusTick, focusEnd]);

  const tryNext = () => {
    if (dictation.listening) return dictation.stop();
    if (!value.trim()) {
      animate(scope.current, { x: [0, -12, 10, -6, 4, 0] }, { duration: 0.42, ease: "easeInOut" });
      ref.current?.focus();
      return;
    }
    onNext();
  };

  const backArrow = dir === "rtl" ? "→" : "←";
  const nextArrow = dir === "rtl" ? "←" : "→";
  const title = `${t(question.lead)}${t(question.em)}${t(question.tail)}`;

  const header = (
    <>
      <p className="label text-muted mb-8">
        {t("survey.question")} {pad(index + 1)} <span className="text-rule">/</span> {pad(total)}
      </p>

      <h1 className="font-serif text-[44px] leading-[1.05] tracking-[-0.01em] sm:text-[56px] lg:text-[64px]">
        {t(question.lead)}
        <em className="italic">{t(question.em)}</em>
        {t(question.tail)}
      </h1>
    </>
  );

  const showDictation = dictation.listening || !!dictation.note;
  const input = (
    <div ref={scope} className="mt-14">
      <div className="flex items-end gap-4">
        <textarea
          ref={ref}
          rows={1}
          value={value}
          onChange={(e) => {
            // Typing takes over from the mic.
            if (dictation.listening) dictation.cancel();
            onChange(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              if (dictation.listening) dictation.stop();
              else if (geo) geo.submit(value, tryNext);
              else tryNext();
            }
          }}
          placeholder={t(question.placeholder)}
          aria-label={title}
          className={`block min-w-0 flex-1 resize-none overflow-hidden border-0 border-b border-rule bg-transparent pb-4 text-start font-sans text-[22px] font-light leading-[1.5] text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-ink sm:text-[26px] ${
            question.long ? "min-h-[140px]" : ""
          } ${dictation.listening ? "border-ink" : ""}`}
        />
        {/* Same height as a one-line field (22/26px x 1.5 line height + 16px padding incl. the 1px rule), bottoms aligned. */}
        <DictationButton dictation={dictation} />
      </div>
      {showDictation ? (
        <div className="min-h-[15px]">
          <DictationStatus dictation={dictation} />
        </div>
      ) : geo ? (
        <HometownHint geo={geo} value={value} t={t} />
      ) : (
        <p className="label mt-4 text-muted">{t("survey.hint")}</p>
      )}
    </div>
  );

  const actions = (
    <div className="mt-16 flex items-center gap-4">
      <button type="button" onClick={onBack} className="btn border-rule text-muted hover:border-ink">
        {backArrow} {t("common.back")}
      </button>
      <motion.button type="button" onClick={tryNext} whileTap={{ scale: 0.98 }} className="btn">
        {t(isLast ? "survey.designBox" : "common.continue")} {nextArrow}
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

  // Desktop: question at the start, map at the end (grid mirrors in RTL). Mobile: map between input and buttons.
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

function HometownHint({ geo, value, t }: { geo: HometownGeo; value: string; t: TFn }) {
  const text = value.trim();
  const failed = geo.status === "failed" && text === geo.settled;
  const willLocate = !!text && text !== geo.settled;
  const key = failed ? "failed" : geo.status === "locating" ? "locating" : willLocate ? "locate" : "continue";
  const dot = <span className="mx-2 text-rule">·</span>;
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
            <span className="text-ink">{t("map.notFound")}</span>
          ) : key === "locating" ? (
            t("map.locating")
          ) : willLocate ? (
            <>
              {t("survey.hometown.locate")} {dot} {t("survey.hometown.orClickMap")}
            </>
          ) : (
            <>
              {t("survey.hometown.continue")}
              {!text && (
                <>
                  {dot} {t("survey.hometown.orClickMap")}
                </>
              )}
            </>
          )}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
