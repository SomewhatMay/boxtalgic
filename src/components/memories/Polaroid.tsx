"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import type { MemoryPost } from "@/lib/posts";

// Deterministic tilt per position so the wall looks hand-pinned but never reshuffles.
const TILTS_DEG = [-2, 1.2, -0.8, 1.8];

const FRAME_SHADOW =
  "shadow-[0_1px_2px_rgba(17,17,17,0.06),0_10px_24px_-10px_rgba(17,17,17,0.22)]";
const FRAME_SHADOW_LIFTED =
  "group-hover:shadow-[0_2px_4px_rgba(17,17,17,0.08),0_22px_40px_-14px_rgba(17,17,17,0.3)] group-focus-within:shadow-[0_2px_4px_rgba(17,17,17,0.08),0_22px_40px_-14px_rgba(17,17,17,0.3)]";

// Straighten and lift on hover/focus; static tilt when motion is reduced.
const MOTION_CLASSES =
  "transition-[rotate,translate,box-shadow] duration-500 ease-out group-hover:-translate-y-1 group-hover:rotate-0 group-focus-within:-translate-y-1 group-focus-within:rotate-0";

const VINTAGE_FILTER =
  "[filter:sepia(0.22)_saturate(0.85)_contrast(0.97)] transition-[filter] duration-500 group-hover:[filter:none] group-focus-within:[filter:none]";

type PolaroidProps = { post: MemoryPost; index: number; reduceMotion: boolean };

export function Polaroid({ post, index, reduceMotion }: PolaroidProps) {
  const tilt = TILTS_DEG[index % TILTS_DEG.length];
  const style = { "--tilt": `${tilt}deg` } as CSSProperties;

  return (
    <figure
      style={style}
      className={`rotate-(--tilt) border border-rule bg-[#fbfaf6] px-3.5 pt-3.5 pb-0 ${FRAME_SHADOW} ${
        reduceMotion ? "" : `${MOTION_CLASSES} ${FRAME_SHADOW_LIFTED}`
      }`}
    >
      {post.image && (
        <div className="relative aspect-square w-full overflow-hidden bg-fog">
          <Image
            src={post.image.src}
            alt={post.image.alt}
            fill
            unoptimized
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
            className={`object-cover ${VINTAGE_FILTER}`}
          />
        </div>
      )}

      <figcaption className="flex h-[60px] items-center justify-center gap-2 px-2">
        <span className="truncate font-serif text-[24px] leading-none italic">{post.item}</span>
        <span className="shrink-0 font-serif text-[18px] leading-none text-muted italic">— {post.name}</span>
      </figcaption>
    </figure>
  );
}
