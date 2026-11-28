"use client";

import { useSyncExternalStore } from "react";
import { FisheyeReel } from "@/components/home/fisheye-reel/FisheyeReel";
import { useReduceMotion } from "@/lib/motionPreference";
import { ReelCards } from "./ReelCards";
import { ReelDesktop } from "./ReelDesktop";

let webgl2Support: boolean | null = null;
function detectWebGL2(): boolean {
  if (webgl2Support === null) {
    try {
      webgl2Support = Boolean(document.createElement("canvas").getContext("webgl2"));
    } catch {
      webgl2Support = false;
    }
  }
  return webgl2Support;
}
const noSubscribe = () => () => {};

/**
 * "How it works" film reel.
 * - Reduced motion (OS or site toggle): static vertical list.
 * - WebGL2: fisheye reel (pinned on desktop, touch drag on mobile).
 * - No WebGL2: CSS reel (pinned strip on desktop, scroll-snap on mobile).
 */
export function FilmReel() {
  const reduceMotion = useReduceMotion();
  const webgl2 = useSyncExternalStore(noSubscribe, detectWebGL2, () => true);

  if (reduceMotion) return <ReelCards layout="column" />;
  if (!webgl2) {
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
  return (
    <>
      <div className="hidden md:block">
        <FisheyeReel mobile={false} />
      </div>
      <div className="md:hidden">
        <FisheyeReel mobile />
      </div>
    </>
  );
}
