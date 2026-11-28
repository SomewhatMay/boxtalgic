"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import type { MemoryKind, MemoryPost } from "@/lib/posts";

const EASE = [0.22, 1, 0.36, 1] as const;

// Varied photo proportions give the masonry its rhythm. Text-only posts ignore these.
const ASPECTS = ["aspect-[4/5]", "aspect-square", "aspect-[4/3]", "aspect-[3/4]"];

const KIND_LABEL: Record<MemoryKind, string> = {
  recipe: "RECIPE",
  candle: "CANDLE",
  stamp: "STAMP",
};

function ago(days: number) {
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  const weeks = Math.round(days / 7);
  return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`;
}

export function PostCard({ post, index }: { post: MemoryPost; index: number }) {
  const aspect = ASPECTS[index % ASPECTS.length];
  const rtl = post.lang === "ur";

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: EASE, delay: (index % 3) * 0.1 }}
      whileHover={{ y: -4 }}
      className="mb-8 flex break-inside-avoid flex-col bg-paper transition-shadow duration-300 hover:shadow-[0_24px_40px_-28px_rgba(17,17,17,0.35)]"
    >
      {post.image ? (
        <div className={`${aspect} relative w-full overflow-hidden bg-fog`}>
          <Image
            src={post.image.src}
            alt={post.image.alt}
            fill
            unoptimized
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="flex min-h-[170px] flex-col justify-end bg-linen p-6">
          <span className="font-serif text-[40px] leading-none italic">{post.item}</span>
        </div>
      )}

      <div className="flex flex-1 flex-col gap-4 pt-5">
        <p className="label">
          <span className="text-muted">{KIND_LABEL[post.kind]}</span>
          {` · "${post.item}"`}
        </p>

        <div>
          <h2 className="font-serif text-[30px] leading-none">{post.name}</h2>
          <p className="mt-2 text-[13px] text-muted">
            from {post.from} · now in {post.now}
          </p>
        </div>

        <div>
          <p lang={post.lang} dir={rtl ? "rtl" : undefined} className="text-[15px] leading-[1.6]">
            {post.story}
          </p>
          {post.translation && (
            <p lang="en" className="mt-3 text-[13px] leading-[1.6] text-muted italic">
              {post.translation}
            </p>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-rule pt-3">
          <span className="label text-muted">{ago(post.daysAgo)}</span>
          <span className="label text-muted tabular-nums" aria-label={`${post.hearts} hearts`}>
            ♡ {post.hearts}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
