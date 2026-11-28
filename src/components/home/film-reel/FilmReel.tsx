"use client";

import { useReducedMotion } from "framer-motion";
import { ReelCards } from "./ReelCards";
import { ReelDesktop } from "./ReelDesktop";

/** "How it works" film reel: pinned scroll on desktop, snap row on mobile, list for reduced motion. */
export function FilmReel() {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <ReelCards layout="column" />;
  return (
    <>
      <div className="hidden md:block">
        <ReelDesktop />
      </div>
      <div className="md:hidden">
        <ReelCards layout="row" />
      </div>
    </>
  );
}
