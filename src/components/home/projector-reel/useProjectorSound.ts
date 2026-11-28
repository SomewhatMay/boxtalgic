"use client";

import { useCallback, useEffect, useRef } from "react";

// Quiet projector sound, synthesised with Web Audio (no audio files):
// a soft sprocket tick as the film advances, and a low "chunk" on each new step.
// On by default, but browsers only allow audio after the visitor's first click / tap / key press,
// so the sound wakes up on that first gesture (scrolling alone does not count).

const TICK_EVERY = 56; // px of film travel per tick
const TICK_VOLUME = 0.05;
const STEP_VOLUME = 0.08;

export function useProjectorSound(enabled: boolean) {
  const ctx = useRef<AudioContext | null>(null);
  const noise = useRef<AudioBuffer | null>(null);
  const last = useRef({ hole: 0, tick: 0 });

  useEffect(() => {
    if (!enabled) return;
    const unlock = () => {
      if (!ctx.current) {
        const ac = new AudioContext();
        const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        noise.current = buf;
        ctx.current = ac;
      }
      if (ctx.current.state === "suspended") void ctx.current.resume();
    };
    const opts = { once: true, capture: true } as const;
    window.addEventListener("pointerdown", unlock, opts);
    window.addEventListener("keydown", unlock, opts);
    window.addEventListener("touchstart", unlock, opts);
    return () => {
      window.removeEventListener("pointerdown", unlock, opts);
      window.removeEventListener("keydown", unlock, opts);
      window.removeEventListener("touchstart", unlock, opts);
    };
  }, [enabled]);

  useEffect(() => () => void ctx.current?.close(), []);

  const burst = useCallback((freq: number, dur: number, vol: number) => {
    const ac = ctx.current;
    if (!ac || ac.state !== "running" || !noise.current) return;
    const t = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = noise.current;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq * (0.9 + Math.random() * 0.2);
    bp.Q.value = 1.2;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(ac.destination);
    src.start(t, Math.random() * 0.5, dur + 0.02);
  }, []);

  /** Film travel in px (any monotonic measure of how far the film has moved). */
  const onMove = useCallback(
    (px: number) => {
      if (!enabled) return;
      const hole = Math.floor(px / TICK_EVERY);
      const now = performance.now();
      if (hole !== last.current.hole && now - last.current.tick > 45) {
        burst(2400, 0.018, TICK_VOLUME);
        last.current.tick = now;
      }
      last.current.hole = hole;
    },
    [enabled, burst],
  );

  const onStep = useCallback(() => {
    if (enabled) burst(200, 0.1, STEP_VOLUME);
  }, [enabled, burst]);

  return { onMove, onStep };
}
