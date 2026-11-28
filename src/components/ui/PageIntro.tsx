import type { ReactNode } from "react";
import { SectionLabel } from "./SectionLabel";

type Props = {
  eyebrow: string;
  /** The page's single H1. Wrap the italic tail in <em> as in Figma ("you leave <em>behind.</em>"). */
  title: ReactNode;
  children?: ReactNode; // optional lead paragraph / meta row
  className?: string;
};

/** Figma "Page intro" (About 36:78): Courier eyebrow, 32px gap, 96px serif H1 at 0.95 leading. */
export function PageIntro({ eyebrow, title, children, className = "" }: Props) {
  return (
    <header className={`flex flex-col gap-8 px-4 pt-10 md:px-8 ${className}`}>
      <SectionLabel>{eyebrow}</SectionLabel>
      <h1 className="text-display max-w-[16ch] [&_em]:italic">{title}</h1>
      {children}
    </header>
  );
}
