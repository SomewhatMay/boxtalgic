import type { CSSProperties } from "react";

// Workaround: globals.css declares `@theme { --font-serif: var(--font-instrument-serif) ... }` (not `@theme inline`),
// so the tokens resolve on :root where next/font's variables don't exist yet -> every font-* utility falls back to
// the browser default. Re-declaring them on a descendant of <body> fixes it locally. Remove once globals.css uses
// `@theme inline` (see Builder notes in .task-lifecycle/feat-box-reveal.md).
export const fontVars = {
  "--font-serif": "var(--font-instrument-serif), Georgia, serif",
  "--font-mono": "var(--font-courier-prime), 'Courier New', monospace",
  "--font-sans": "var(--font-montserrat), system-ui, sans-serif",
  fontFamily: "var(--font-montserrat), system-ui, sans-serif",
} as CSSProperties;
