"use client";

import { motion, useAnimate } from "framer-motion";
import { useEffect, useLayoutEffect, useRef } from "react";
import { pad, type Question } from "./questions";

type Props = {
  question: Question;
  index: number;
  total: number;
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
  isLast: boolean;
};

export function QuestionStep({ question, index, total, value, onChange, onNext, onBack, isLast }: Props) {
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

  const tryNext = () => {
    if (!value.trim()) {
      animate(scope.current, { x: [0, -12, 10, -6, 4, 0] }, { duration: 0.42, ease: "easeInOut" });
      ref.current?.focus();
      return;
    }
    onNext();
  };

  return (
    <div className="w-full max-w-[960px]">
      <p className="label text-muted mb-8">
        Question {pad(index + 1)} <span className="text-rule">/</span> {pad(total)}
      </p>

      <h1 className="font-serif text-[44px] leading-[1.05] tracking-[-0.01em] sm:text-[56px] lg:text-[64px]">
        {question.lead}
        <em className="italic">{question.em}</em>
        {question.tail}
      </h1>

      <div ref={scope} className="mt-14">
        <textarea
          ref={ref}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              tryNext();
            }
          }}
          placeholder={question.placeholder}
          aria-label={`${question.lead}${question.em}${question.tail}`}
          className={`block w-full resize-none overflow-hidden border-0 border-b border-rule bg-transparent pb-4 font-sans text-[22px] font-light leading-[1.5] text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-ink sm:text-[26px] ${
            question.long ? "min-h-[140px]" : ""
          }`}
        />
        <p className="label mt-4 text-muted">
          Enter <span aria-hidden>↵</span> to continue <span className="mx-2 text-rule">·</span> Shift + Enter for a new
          line
        </p>
      </div>

      <div className="mt-16 flex items-center gap-4">
        <button type="button" onClick={onBack} className="btn border-rule text-muted hover:border-ink">
          ← Back
        </button>
        <motion.button type="button" onClick={tryNext} whileTap={{ scale: 0.98 }} className="btn">
          {isLast ? "Design my box" : "Continue"} →
        </motion.button>
      </div>
    </div>
  );
}
