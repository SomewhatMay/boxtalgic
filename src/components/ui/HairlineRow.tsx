import type { ReactNode } from "react";

type Props = {
  index: string; // e.g. "B — 1"
  title: ReactNode;
  body?: ReactNode;
  titleAs?: "h2" | "h3" | "p";
  className?: string;
};

/** Figma "Belief" row (About 36:117): index + serif title on the start side, muted body on the end side, hairline below. */
export function HairlineRow({ index, title, body, titleAs: Title = "h3", className = "" }: Props) {
  return (
    <div
      className={`flex min-h-[120px] flex-col gap-4 border-b border-rule py-8 md:flex-row md:items-center md:justify-between md:gap-12 ${className}`}
    >
      <div className="flex items-baseline gap-6 md:gap-12">
        <span className="label shrink-0">{index}</span>
        <Title className="font-serif text-[32px] leading-[1.15]">{title}</Title>
      </div>
      {body && <p className="text-[16px] leading-[1.6] text-muted md:max-w-[420px]">{body}</p>}
    </div>
  );
}
