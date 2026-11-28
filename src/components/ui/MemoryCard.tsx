import Link from "next/link";
import { ImageFrame } from "./ImageFrame";

type Props = {
  href: string;
  image?: string;
  alt: string;
  category: string; // already translated, e.g. "FOOD"
  title: string; // user memory content: never translated
  meta: string; // e.g. "KITCHEN, COLOMBO, 1983"
  priority?: boolean;
  sizes?: string;
  className?: string;
};

/**
 * Figma "Memory card" (40:40): 1px ink frame, 24px white mat, 4:5 image, then category, title, caption.
 * Focus: the whole card is one link; the 2px focus ring wraps it and the photo eases to full colour.
 */
export function MemoryCard({ href, image, alt, category, title, meta, priority, sizes = "(max-width: 768px) 85vw, 410px", className = "" }: Props) {
  return (
    <Link href={href} className={`group flex flex-col gap-4 ${className}`}>
      <div className="border border-ink bg-paper p-6 transition-[border-width] group-focus-visible:border-2 group-focus-visible:p-[23px]">
        <ImageFrame src={image} alt={alt} ratio="4/5" sizes={sizes} priority={priority} />
      </div>
      <div className="flex flex-col gap-2">
        <p className="label">
          <span aria-hidden className="inline-block rtl:-scale-x-100">▸</span> {category}
        </p>
        <h3 className="font-serif text-[24px] leading-[1.2] group-hover:underline group-focus-visible:underline">{title}</h3>
        <p className="label text-muted">{meta}</p>
      </div>
    </Link>
  );
}
