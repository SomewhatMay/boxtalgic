import Image from "next/image";
import type { ReelFrame } from "@/lib/reel";

// Figma "Film / Frame" (44:96): one 35mm 3:2 frame with the roll's colour grade.
const PLACEHOLDER = "linear-gradient(127deg, rgb(227,201,166) 0%, rgb(176,138,102) 41.667%, rgb(94,70,54) 83.333%)";
const VIGNETTE =
  "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 540 360' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect width='100%' height='100%' fill='url(%23g)'/><defs><radialGradient id='g' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(30 0 0 20 270 180)'><stop stop-color='rgba(0,0,0,0)' offset='0.6'/><stop stop-color='rgba(26,14,6,0.45)' offset='1'/></radialGradient></defs></svg>\")";
const LIGHT_LEAK =
  "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 540 360' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect width='100%' height='100%' fill='url(%23g)'/><defs><radialGradient id='g' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(20.769 0 0 20 0 100)'><stop stop-color='rgba(255,90,20,0.9)' offset='0'/><stop stop-color='rgba(255,119,42,0.65)' offset='0.2'/><stop stop-color='rgba(255,148,64,0.4)' offset='0.4'/><stop stop-color='rgba(255,192,112,0)' offset='1'/></radialGradient></defs></svg>\")";

type Props = {
  frame: ReelFrame;
  className?: string;
  sizes?: string;
  /** Fade the grade on hover. Off inside the moving strip: it forces repaints while scrolling. */
  hoverReveal?: boolean;
};

export function FilmFrame({ frame, className = "", sizes = "540px", hoverReveal = true }: Props) {
  return (
    <div className={`group relative overflow-hidden bg-film-base ${className}`}>
      {frame.src ? (
        <Image src={frame.src} alt={frame.alt ?? ""} fill sizes={sizes} className="object-cover" />
      ) : (
        <div aria-hidden className="absolute inset-0" style={{ backgroundImage: PLACEHOLDER }} />
      )}
      {/* Colour grade: eases off on desktop hover to reveal full colour. */}
      <div
        aria-hidden
        className={`absolute inset-0 ${
          hoverReveal ? "transition-opacity duration-[900ms] ease-out-soft md:group-hover:opacity-0" : ""
        }`}
      >
        <div className="absolute inset-0 bg-[#33261c] mix-blend-lighten" />
        <div className="absolute inset-0 bg-[#d08a3c] mix-blend-soft-light opacity-35" />
        <div className="absolute inset-0 bg-[#f2e3c8] mix-blend-darken" />
        <div className="absolute inset-0 bg-[#8a8a8a] mix-blend-saturation opacity-25" />
      </div>
      <div aria-hidden className="absolute inset-0 mix-blend-multiply" style={{ backgroundImage: VIGNETTE }} />
      {frame.lightLeak && (
        <div aria-hidden className="absolute inset-0 mix-blend-screen" style={{ backgroundImage: LIGHT_LEAK }} />
      )}
      <div aria-hidden className="absolute inset-0 bg-[#808080] mix-blend-overlay opacity-45" />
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
