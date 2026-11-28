"use client";
import { LanguagePicker } from "@/components/i18n/LanguagePicker";
import { SITE_NAME } from "@/components/site/nav";

import Link from "next/link";
import { useState } from "react";
import { MEMORY_POSTS, type MemoryKind } from "@/lib/posts";
import { PostCard } from "./PostCard";

type Filter = "all" | MemoryKind;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "ALL" },
  { value: "recipe", label: "RECIPES" },
  { value: "candle", label: "CANDLES" },
  { value: "stamp", label: "STAMPS" },
];

export function MemoriesWall() {
  const [filter, setFilter] = useState<Filter>("all");
  const posts = filter === "all" ? MEMORY_POSTS : MEMORY_POSTS.filter((p) => p.kind === filter);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <header className="flex items-center justify-between border-b border-rule px-4 py-6 md:px-8">
        <Link href="/" className="font-serif text-[28px] leading-none">
          {SITE_NAME}
        </Link>
        <div className="flex items-center gap-4">
          <span className="label hidden text-muted sm:inline">{MEMORY_POSTS.length} memories</span>
          <LanguagePicker />
        </div>
      </header>

      <section className="px-4 pt-16 pb-12 md:px-8 md:pt-24">
        <p className="label text-muted">MEMORIES</p>
        <h1 className="mt-5 font-serif text-[52px] leading-[0.95] md:text-[96px]">
          Tables set <em className="italic">far from home</em>
        </h1>
        <p className="mt-6 max-w-[520px] text-[16px] leading-[1.6] text-muted">
          Eighteen notes from people who opened a box and, for a minute, were back in a kitchen far away.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-4">
          <div role="group" aria-label="Filter posts" className="flex flex-wrap items-center gap-x-4 gap-y-2">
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
                  {f.label}
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-6">
          <button type="button" disabled className="btn pointer-events-none opacity-40">
            SHARE YOUR BOX
          </button>
          <span className="label text-muted">Coming soon. Posting opens with your next box.</span>
        </div>
      </section>

      <main className="flex-1 px-4 pb-24 md:px-8">
        <div className="columns-1 gap-8 md:columns-3 xl:columns-4">
          {posts.map((post, i) => (
            <PostCard key={post.id} post={post} index={i} />
          ))}
        </div>
      </main>

      <footer className="flex justify-between border-t border-rule px-4 py-5 md:px-8">
        <span className="label text-muted">A box of home, built from your memories</span>
        <span className="label hidden text-muted sm:inline">Est. from memory</span>
      </footer>
    </div>
  );
}
