import type { ReelState } from "@/lib/reel";

/** Label + heading of one reel state (Figma "Step label" / "Step heading"). */
export function ReelHeading({ state }: { state: ReelState }) {
  return (
    <>
      <p className="label">{state.label}</p>
      <h3 className="mt-[15px] font-serif text-[clamp(32px,3.333vw,48px)] leading-[1.05]">
        {state.heading}
        {state.headingItalic && (
          <>
            <br />
            <em>{state.headingItalic}</em>
          </>
        )}
      </h3>
    </>
  );
}

export function ReelNumeral({ value, className = "" }: { value: string; className?: string }) {
  return (
    <span aria-hidden className={`block font-serif leading-[0.9] text-rule ${className}`}>
      {value}
    </span>
  );
}
