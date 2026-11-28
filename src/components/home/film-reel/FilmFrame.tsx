import Image from "next/image";
import type { ReelFrame } from "@/lib/reel";

// Figma "Film / Frame" (44:96): one 35mm 3:2 frame with the roll's colour grade.
// Figma builds the grade from 6 blend-mode layers; blend modes make every repaint of the
// moving strip expensive, so the look is reproduced here with plain gradients + a CSS filter.

// Figma placeholder gradient with the warm/faded/desaturated grade already applied.
const GRADED_PLACEHOLDER =
  "linear-gradient(127deg, rgb(222,193,158) 0%, rgb(171,131,96) 41.667%, rgb(96,70,52) 83.333%)";
// Same grade for real photos (matte, warm, slightly desaturated).
const PHOTO_GRADE = "[filter:sepia(0.35)_contrast(0.95)_saturate(0.85)_brightness(1.02)]";
// Figma vignette: ellipse 300×200 centred, clear to 60%, rgba(26,14,6,0.45) at the edge.
const VIGNETTE = "radial-gradient(55.6% 55.6% at 50% 50%, rgba(26,14,6,0) 60%, rgba(26,14,6,0.45) 100%)";
// Figma light leak: warm flare from the left edge (normal blending, alphas tuned to match screen).
const LIGHT_LEAK =
  "radial-gradient(38.5% 55.6% at 0% 27.8%, rgba(255,90,20,0.7) 0%, rgba(255,119,42,0.5) 20%, rgba(255,148,64,0.3) 40%, rgba(255,192,112,0) 100%)";

type Props = {
  frame: ReelFrame;
  className?: string;
  sizes?: string;
  /** Ease a photo to full colour on desktop hover. Off inside the moving strip. */
  hoverReveal?: boolean;
};

export function FilmFrame({ frame, className = "", sizes = "540px", hoverReveal = true }: Props) {
  const overlays = frame.lightLeak ? `${LIGHT_LEAK}, ${VIGNETTE}` : VIGNETTE;
  return (
    <div className={`group relative overflow-hidden bg-film-base ${className}`}>
      {frame.src ? (
        <Image
          src={frame.src}
          alt={frame.alt ?? ""}
          fill
          sizes={sizes}
          className={`object-cover ${PHOTO_GRADE} ${
            hoverReveal ? "transition-[filter] duration-[900ms] ease-out-soft md:group-hover:filter-none" : ""
          }`}
        />
      ) : (
        <div aria-hidden className="absolute inset-0" style={{ backgroundImage: GRADED_PLACEHOLDER }} />
      )}
      <div aria-hidden className="absolute inset-0" style={{ backgroundImage: overlays }} />
      {/* Slot label: design placeholder printed on the frame graphic (aria-hidden), gone once a photo is set. */}
      {!frame.src && (
        <p
          aria-hidden
          className="absolute left-[3.7%] bottom-[5.5%] font-mono text-[11px] tracking-[0.08em] whitespace-nowrap text-film-label/80"
        >
          {frame.slotLabel}
        </p>
      )}
    </div>
  );
}
