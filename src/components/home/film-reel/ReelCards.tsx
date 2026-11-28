import { REEL_FRAMES, REEL_STATES } from "@/lib/reel";
import { FilmFrame } from "./FilmFrame";
import { ReelHeading, ReelNumeral } from "./ReelText";

type Layout = "row" | "column";

const [INTRO, ...STEPS] = REEL_STATES;

// White perforation tile for the dark film band (mobile / reduced motion).
const PERFS =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='12'><rect x='6' width='11' height='12' rx='2' fill='white'/></svg>\")";

/**
 * Non-pinned reel. "row": native horizontal scroll-snap (<768px).
 * "column": plain vertical list (prefers-reduced-motion).
 */
export function ReelCards({ layout }: { layout: Layout }) {
  const list =
    layout === "row"
      ? "flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none]"
      : "flex flex-col gap-16 px-4 md:px-8";
  const card = layout === "row" ? "w-[85vw] shrink-0 snap-center" : "w-full max-w-[720px]";

  return (
    <section aria-labelledby="reel-title-cards" className="flex flex-col gap-10">
      <div className="px-4 md:px-8">
        <h2 id="reel-title-cards" className="label text-muted">
          HOW IT WORKS
        </h2>
        <div className="mt-6 max-w-[540px]">
          <ReelHeading state={INTRO} />
        </div>
        <p className="body-copy mt-6 text-[16px] md:text-[18px]">{INTRO.body}</p>
      </div>

      <ol className={list}>
        {STEPS.map((step) => {
          const frame = step.frameIndex === null ? null : REEL_FRAMES[step.frameIndex];
          return (
            <li key={step.numeral} className={card}>
              {frame && (
                <div
                  className="bg-film px-[4%] py-6"
                  style={{
                    backgroundImage: `${PERFS}, ${PERFS}`,
                    backgroundRepeat: "repeat-x, repeat-x",
                    backgroundPosition: "0 6px, 0 calc(100% - 6px)",
                  }}
                >
                  <FilmFrame frame={frame} className="aspect-[3/2] w-full" sizes="85vw" />
                </div>
              )}
              <div className="mt-6 flex gap-4">
                <ReelNumeral value={step.numeral} className="text-[64px]" />
                <div className="min-w-0 pt-2">
                  <ReelHeading state={step} />
                </div>
              </div>
              <p className="body-copy mt-4 text-[16px] md:text-[18px]">{step.body}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
