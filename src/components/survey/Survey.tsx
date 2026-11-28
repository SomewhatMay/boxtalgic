"use client";
import { LanguagePicker } from "@/components/i18n/LanguagePicker";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useT } from "@/components/i18n/I18nProvider";
import type { SurveyAnswers } from "@/lib/types";
import { DesigningLoader } from "./DesigningLoader";
import { QuestionStep } from "./QuestionStep";
import { EMPTY_ANSWERS, pad, QUESTIONS } from "./questions";
import { useHometownGeo } from "./useHometownGeo";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Survey() {
  const t = useT();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [answers, setAnswers] = useState<SurveyAnswers>(EMPTY_ANSWERS);
  const [done, setDone] = useState(false);

  // Lives here (not in the step) so Back to step 1 restores the pin.
  const setHometown = useCallback((v: string) => setAnswers((a) => ({ ...a, hometown: v })), []);
  const geo = useHometownGeo(answers.hometown, setHometown);

  const total = QUESTIONS.length;
  const q = QUESTIONS[step];

  const next = () => {
    setDir(1);
    if (step === total - 1) setDone(true);
    else setStep((s) => s + 1);
  };
  const back = () => {
    if (step === 0) return router.push("/");
    setDir(-1);
    setStep((s) => s - 1);
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <header className="flex items-center justify-between border-b border-rule px-8 py-6">
        <Link href="/" className="font-serif text-[28px] leading-none">
          boxstolgic
        </Link>
        <div className="flex items-center gap-6">
          <LanguagePicker />
          <div className="hidden gap-1.5 sm:flex" aria-hidden>
            {QUESTIONS.map((_, i) => (
              <span key={i} className="relative h-px w-8 bg-rule">
                <motion.span
                  className="absolute inset-0 origin-left bg-ink rtl:origin-right"
                  initial={false}
                  animate={{ scaleX: done || i < step ? 1 : i === step ? 0.5 : 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                />
              </span>
            ))}
          </div>
          <span className="label tabular-nums">
            {done ? t("survey.sent") :`${pad(step + 1)} / ${pad(total)}`}
          </span>
        </div>
      </header>

      <main className="flex flex-1 items-center px-8 py-16">
        <AnimatePresence mode="wait" custom={dir}>
          {done ? (
            <motion.div
              key="loader"
              className="w-full"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              <DesigningLoader answers={answers} />
            </motion.div>
          ) : (
            <motion.div
              key={q.key}
              className="w-full"
              custom={dir}
              variants={{
                enter: (d: number) => ({ opacity: 0, y: d * 48, filter: "blur(4px)" }),
                center: { opacity: 1, y: 0, filter: "blur(0px)" },
                exit: (d: number) => ({ opacity: 0, y: d * -48, filter: "blur(4px)" }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.45, ease: EASE }}
            >
              <QuestionStep
                question={q}
                index={step}
                total={total}
                value={answers[q.key]}
                onChange={(v) => setAnswers((a) => ({ ...a, [q.key]: v }))}
                onNext={next}
                onBack={back}
                isLast={step === total - 1}
                geo={q.key === "hometown" ? geo : undefined}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="flex justify-between border-t border-rule px-8 py-5">
        <span className="label text-muted">{t("survey.tagline")}</span>
        <span className="label hidden text-muted sm:inline">{t("survey.est")}</span>
      </footer>
    </div>
  );
}
