"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Projector sound, synthesised with Web Audio (no audio files):
// - a sprocket "tick" every time a perforation passes the gate,
// - a soft motor whirr whose volume follows scroll speed,
// - a low "chunk" when the reel moves to a new step.
// Off by default; browsers only allow audio after the visitor turns it on.

const SPROCKET = 56; // px between perforations (matches the rail pattern)

export function useProjectorSound() {
  const [on, setOn] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const noise = useRef<AudioBuffer | null>(null);
  const whirr = useRef<GainNode | null>(null);
  const last = useRef({ x: 0, t: 0, hole: 0, tick: 0 });

  const ensure = useCallback(() => {
    if (ctx.current) return ctx.current;
    const ac = new AudioContext();
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noise.current = buf;

    // Motor whirr: looping noise, low-passed, silent until the film moves.
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 380;
    const g = ac.createGain();
    g.gain.value = 0;
    src.connect(lp).connect(g).connect(ac.destination);
    src.start();
    whirr.current = g;
    ctx.current = ac;
    return ac;
  }, []);

  const burst = useCallback((freq: number, q: number, dur: number, vol: number) => {
    const ac = ctx.current;
    if (!ac || !noise.current) return;
    const t = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = noise.current;
    src.playbackRate.value = 0.85 + Math.random() * 0.3;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq * (0.9 + Math.random() * 0.2);
    bp.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(ac.destination);
    src.start(t, Math.random() * 1.5, dur + 0.02);
  }, []);

  /** Call with the strip's x position on every scroll frame. */
  const onMove = useCallback(
    (x: number) => {
      const now = performance.now();
      const l = last.current;
      const speed = Math.abs(x - l.x) / Math.max(1, now - l.t); // px per ms
      l.x = x;
      l.t = now;
      if (!on || !ctx.current) return;

      const g = whirr.current;
      if (g) {
        const ac = ctx.current;
        g.gain.cancelScheduledValues(ac.currentTime);
        g.gain.setTargetAtTime(Math.min(0.05, speed * 0.02), ac.currentTime, 0.05);
        g.gain.setTargetAtTime(0, ac.currentTime + 0.12, 0.15); // fade out when scrolling stops
      }

      const hole = Math.floor(-x / SPROCKET);
      if (hole !== l.hole && now - l.tick > 32) {
        burst(2600, 1.4, 0.022, 0.32);
        l.tick = now;
      }
      l.hole = hole;
    },
    [on, burst],
  );

  const onStep = useCallback(() => {
    if (on) burst(220, 0.9, 0.12, 0.5);
  }, [on, burst]);

  const toggle = useCallback(() => {
    const ac = ensure();
    if (ac.state === "suspended") void ac.resume();
    setOn((v) => !v);
  }, [ensure]);

  useEffect(() => () => void ctx.current?.close(), []);

  return { on, toggle, onMove, onStep };
}
