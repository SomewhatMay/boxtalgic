import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** Render as a heading when the label is the section's only title (keeps heading order). */
  as?: "p" | "h2" | "h3" | "span";
  tone?: "ink" | "muted";
  className?: string;
  id?: string;
};

/** Courier eyebrow / section label (Figma 13px → 16px site minimum), uppercase, 0.04em tracking. */
export function SectionLabel({ children, as: Tag = "p", tone = "muted", className = "", id }: Props) {
  return (
    <Tag id={id} className={`label ${tone === "muted" ? "text-muted" : "text-ink"} ${className}`}>
      {children}
    </Tag>
  );
}
