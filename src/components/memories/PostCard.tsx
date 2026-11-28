"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useT } from "@/components/i18n/I18nProvider";
import type { TFn } from "@/lib/i18n/translate";
import type { MemoryPost } from "@/lib/posts";
import { useReduceMotion } from "@/lib/motionPreference";
import { Polaroid } from "./Polaroid";

const EASE = [0.22, 1, 0.36, 1] as const;
const EXPAND_SECONDS = 0.3;

function ago(t: TFn, days: number) {
  if (days === 0) return t("memories.ago.today");
  if (days === 1) return t("memories.ago.yesterday");
  if (days < 7) return t("memories.ago.days", { n: days });
  const weeks = Math.round(days / 7);
  return weeks === 1 ? t("memories.ago.week") : t("memories.ago.weeks", { n: weeks });
}

export function PostCard({ post, index }: { post: MemoryPost; index: number }) {
  const t = useT();
  const reduceMotion = useReduceMotion();
  const [expanded, setExpanded] = useState(false);
  const storyId = useId();
  const rtl = post.lang === "ur";

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: EASE, delay: (index % 3) * 0.1 }}
      className="group mb-14 flex break-inside-avoid flex-col"
    >
      <Polaroid post={post} index={index} reduceMotion={reduceMotion} />

      <div className="flex flex-col gap-4 px-1 pt-7">
        <p className="label">
          <span className="text-muted">{t(`memories.kind.${post.kind}`)}</span>
          {` · "${post.item}"`}
        </p>

        <div>
          <h2 className="font-serif text-[28px] leading-none">{post.name}</h2>
          <p className="mt-2 text-[16px] text-muted">
            {t("memories.fromNow", { from: post.from, now: post.now })}
          </p>
        </div>

        <div id={storyId}>
          <p
            lang={post.lang}
            dir={rtl ? "rtl" : "ltr"} // explicit: an English post on the Urdu page must stay LTR
            className={`text-[16px] leading-[1.6] ${expanded ? "" : "line-clamp-2"}`}
          >
            {post.story}
          </p>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="more"
                initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : EXPAND_SECONDS, ease: EASE }}
                className="overflow-hidden"
              >
                {post.translation && (
                  <p lang="en" dir="ltr" className="mt-3 text-[16px] leading-[1.6] text-muted italic">
                    {post.translation}
                  </p>
                )}
                <div className="mt-4 flex items-center justify-between border-t border-rule pt-3">
                  <span className="label text-muted">{ago(t, post.daysAgo)}</span>
                  <span className="label text-muted tabular-nums" aria-label={t("memories.hearts", { n: post.hearts })}>
                    ♡ {post.hearts}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={storyId}
          onClick={() => setExpanded((open) => !open)}
          className="label -mt-1 inline-flex min-h-11 cursor-pointer items-center self-start underline decoration-1 underline-offset-4 transition-colors hover:text-muted"
        >
          {expanded ? `${t("memories.less")} ▴` : `${t("memories.more")} ▾`}
        </button>
      </div>
    </motion.article>
  );
}
