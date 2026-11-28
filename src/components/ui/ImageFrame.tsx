"use client";

import Image from "next/image";
import { useState } from "react";

export type Ratio = "4/5" | "16/9" | "4/3" | "3/2" | "1/1";
const ASPECT: Record<Ratio, string> = {
  "4/5": "aspect-[4/5]",
  "16/9": "aspect-video",
  "4/3": "aspect-[4/3]",
  "3/2": "aspect-[3/2]",
  "1/1": "aspect-square",
};

type Props = {
  /** Path from "/" (never "public/…"). Omit for a deliberate grey placeholder (e.g. team portraits). */
  src?: string;
  /** Required. Use "" only for purely decorative images. */
  alt: string;
  ratio: Ratio;
  /** Must match the rendered width, e.g. "(max-width: 768px) 100vw, 50vw". */
  sizes: string;
  /** Only the first image visible on a page. Everything else lazy-loads. */
  priority?: boolean;
  /** Light vintage tint that eases to full colour on hover / focus. On by default. */
  vintage?: boolean;
  className?: string;
};

/**
 * Fixed-ratio box with a cover-fit next/image (no stretch, no layout shift). Never put text on top.
 * If the file is missing or fails to load, shows the plain grey Figma placeholder instead of a broken image.
 */
export function ImageFrame({ src, alt, ratio, sizes, priority = false, vintage = true, className = "" }: Props) {
  const [failed, setFailed] = useState(false);
  const box = `relative overflow-hidden bg-fog ${ASPECT[ratio]} ${className}`;

  if (!src || failed) {
    return alt ? <div role="img" aria-label={alt} className={box} /> : <div aria-hidden className={box} />;
  }
  return (
    <div className={box}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${vintage ? "img-vintage" : ""}`}
        onError={() => {
          console.error(`[image] could not load ${src}`);
          setFailed(true);
        }}
      />
    </div>
  );
}
