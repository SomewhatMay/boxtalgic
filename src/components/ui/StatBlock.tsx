import type { ReactNode } from "react";

type Props = { figure: string; body: ReactNode; source?: string; className?: string };

/** Figma "Stat" (About 36:102): big serif figure, centred body, Courier source. */
export function StatBlock({ figure, body, source, className = "" }: Props) {
  return (
    <div className={`flex flex-col items-center gap-4 px-8 text-center ${className}`}>
      <p className="text-stat">{figure}</p>
      <p className="max-w-[320px] text-[16px] leading-[1.6]">{body}</p>
      {source && <p className="label text-muted">{source}</p>}
    </div>
  );
}

/** Row of StatBlocks with hairline dividers (stacked with top rules on small screens). */
export function StatGrid({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`grid gap-y-12 md:grid-cols-3 md:gap-y-0 [&>*+*]:border-rule max-md:[&>*+*]:border-t max-md:[&>*+*]:pt-12 md:[&>*+*]:border-s ${className}`}
    >
      {children}
    </div>
  );
}
