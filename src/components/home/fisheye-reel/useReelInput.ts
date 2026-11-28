"use client";

import { type RefObject, useCallback, useEffect, useRef } from "react";
import { REEL_GL, type ReelLayout } from "./config";
import type { ReelController } from "./FisheyeCanvas";

type Options = {
  controller: RefObject<ReelController>;
  layout: ReelLayout | null;
  sectionRef: RefObject<HTMLElement | null>;
  scrollDriven: boolean; // desktop: page scroll through the pinned section moves the strip
  paused: boolean;
  onFirstMove: () => void;
};

/** Wheel / scroll / drag / keyboard -> controller.target, with snap-to-frame when idle. */
export function useReelInput({ controller, layout, sectionRef, scrollDriven, paused, onFirstMove }: Options) {
  const snapTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const drag = useRef<{ id: number; x: number } | null>(null);

  const nudge = useCallback(
    (px: number) => {
      if (!layout || px === 0) return;
      const c = controller.current;
      c.target += px;
      c.invalidate();
      onFirstMove();
      clearTimeout(snapTimer.current);
      snapTimer.current = setTimeout(() => {
        c.target = Math.round(c.target / layout.span) * layout.span;
        c.invalidate();
      }, REEL_GL.SNAP_DELAY_MS);
    },
    [controller, layout, onFirstMove],
  );

  const step = useCallback(
    (frames: number) => {
      if (!layout) return;
      const c = controller.current;
      clearTimeout(snapTimer.current);
      c.target = (Math.round(c.target / layout.span) + frames) * layout.span;
      c.invalidate();
      onFirstMove();
    },
    [controller, layout, onFirstMove],
  );

  // Vertical page scroll through the pinned section -> one pass visits every real frame once.
  useEffect(() => {
    if (!scrollDriven || paused || !layout) return;
    let last = window.scrollY;
    const onScroll = () => {
      const section = sectionRef.current;
      const delta = window.scrollY - last;
      last = window.scrollY;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const travel = Math.max(1, section.offsetHeight - window.innerHeight);
      nudge(delta * ((layout.span * (layout.frames - 1)) / travel));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrollDriven, paused, layout, sectionRef, nudge]);

  useEffect(() => () => clearTimeout(snapTimer.current), []);

  const handlers = {
    onWheel: (e: React.WheelEvent) => {
      if (!paused && Math.abs(e.deltaX) > Math.abs(e.deltaY)) nudge(e.deltaX); // trackpad sideways swipe
    },
    onPointerDown: (e: React.PointerEvent) => {
      if (paused) return;
      drag.current = { id: e.pointerId, x: e.clientX };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (!drag.current || drag.current.id !== e.pointerId) return;
      nudge(drag.current.x - e.clientX);
      drag.current.x = e.clientX;
    },
    onPointerUp: (e: React.PointerEvent) => {
      if (drag.current?.id === e.pointerId) drag.current = null;
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        step(e.key === "ArrowLeft" ? -1 : 1);
      }
    },
  };

  return { step, handlers };
}
