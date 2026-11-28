import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  /** "end" puts ▸ after the text; "start" puts ← before it. Arrows mirror in right-to-left languages. */
  arrow?: "start" | "end" | "none";
  className?: string;
} & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">;

/** Underlined Courier link ("▸ SEE WHERE", "← BACK TO ARCHIVE"). ≥44px tall hit area. */
export function TextLink({ href, children, arrow = "none", className = "", ...rest }: Props) {
  return (
    <Link
      href={href}
      className={`label inline-flex min-h-11 items-center gap-2 underline underline-offset-4 ${className}`}
      {...rest}
    >
      {arrow === "start" && <Arrow dir="start" />}
      <span>{children}</span>
      {arrow === "end" && <Arrow dir="end" />}
    </Link>
  );
}

/** Direction-aware arrow: flips in RTL. Decorative. */
export function Arrow({ dir }: { dir: "start" | "end" }) {
  return (
    <span aria-hidden className="inline-block rtl:-scale-x-100">
      {dir === "start" ? "←" : "▸"}
    </span>
  );
}
