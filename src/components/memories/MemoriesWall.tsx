"use client";
import { SiteHeader } from "@/components/site/SiteHeader";

import { useState } from "react";
import { useT } from "@/components/i18n/I18nProvider";
import { MEMORY_POSTS, type MemoryKind } from "@/lib/posts";
import { PostCard } from "./PostCard";

type Filter = "all" | MemoryKind;

const FILTERS: { value: Filter; label: `memories.filter.${Filter}` }[] = [
  { value: "all", label: "memories.filter.all" },
  { value: "recipe", label: "memories.filter.recipe" },
  { value: "candle", label: "memories.filter.candle" },
  { value: "stamp", label: "memories.filter.stamp" },
];

// Only posts with a photo make it onto the polaroid wall.
const PHOTO_POSTS = MEMORY_POSTS.filter((p) => p.image);

export function MemoriesWall() {
  const t = useT();
  const [filter, setFilter] = useState<Filter>("all");
  const posts = filter === "all" ? PHOTO_POSTS : PHOTO_POSTS.filter((p) => p.kind === filter);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader position="sticky" />

      <section className="px-4 pt-16 pb-12 md:px-8 md:pt-24">
        <p className="label text-muted">{t("memories.count", { count: PHOTO_POSTS.length })}</p>
        <h1 className="mt-5 font-serif text-[52px] leading-[0.95] md:text-[96px]">
          {t("memories.title.lead")}
          <em className="italic">{t("memories.title.em")}</em>
          {t("memories.title.tail")}
        </h1>
        <p className="mt-6 max-w-[520px] text-[16px] leading-[1.6] text-muted">{t("memories.intro")}</p>

        <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-4">
          <div role="group" aria-label={t("memories.filter.label")} className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {FILTERS.map((f, i) => (
              <span key={f.value} className="flex items-center gap-4">
                {i > 0 && (
                  <span aria-hidden className="label text-rule">
                    ·
                  </span>
                )}
                <button
                  type="button"
                  aria-pressed={filter === f.value}
                  onClick={() => setFilter(f.value)}
                  className={`label cursor-pointer border-b pb-0.5 transition-colors ${
                    filter === f.value ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {t(f.label)}
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-6">
          <button type="button" disabled className="btn pointer-events-none opacity-40">
            {t("memories.share")}
          </button>
        </div>
      </section>

      <main className="flex-1 overflow-x-clip px-4 pt-4 pb-24 md:px-8">
        <div className="columns-1 gap-10 px-2 md:columns-2 lg:columns-3 xl:columns-4">
          {posts.map((post, i) => (
            <PostCard key={post.id} post={post} index={i} />
          ))}
        </div>
      </main>

      <footer className="flex justify-between border-t border-rule px-4 py-5 md:px-8">
        <span className="label text-muted">{t("survey.tagline")}</span>
        <span className="label hidden text-muted sm:inline">{t("survey.est")}</span>
      </footer>
    </div>
  );
}
