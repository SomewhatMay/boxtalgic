"use client";
import { useLocale } from "@/components/i18n/I18nProvider";
import { Html } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { useReduceMotion } from "@/lib/motionPreference";
import { ITEM_RISE_DUR, clamp01, easeOutCubic, lerp } from "./helpers";

import { useRevealTime } from "./stage/RevealClock";

export const FOCUS_DIST = 4.2;

/** World-space point in front of the camera, centred in the space the detail panel leaves free. */
function focusPoint(camera: THREE.Camera, size: { width: number; height: number }, rtl: boolean, out: THREE.Vector3) {
  const fov = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
  const vh = 2 * FOCUS_DIST * Math.tan(fov / 2);
  const vw = vh * (size.width / size.height);
  const mobile = size.width < 768;
  const panelPx = Math.min(480, size.width * 0.45);
  const x = mobile ? 0 : (rtl ? 1 : -1) * (panelPx / size.width / 2) * vw;
  // mobile: the panel covers the lower ~58%, so the item sits small in the band above it
  const y = mobile ? vh * 0.25 : 0;
  out.set(x, y, -FOCUS_DIST);
  camera.localToWorld(out);
  return mobile ? 0.42 : 1;
}

type Props = {
  id: string;
  label: string;
  slot: THREE.Vector3;
  delay: number;
  scale: number;
  focusScale: number;
  labelY: number;
  tilt: [number, number, number];
  phase: number;
  focusedId: string | null;
  onSelect: (id: string) => void;
  /** Stable DOM layer for labels; avoids drei Html remounting its React root (React 19 warning). */
  labels: RefObject<HTMLDivElement | null>;
  children: ReactNode;
};

export function Artefact({ id, label, slot, delay, scale, focusScale, labelY, tilt, phase, focusedId, onSelect, labels, children }: Props) {
  const { dir } = useLocale();
  const time = useRevealTime();
  // Reduce motion: no looping bob/sway once the items have settled.
  const sway = useReduceMotion() ? 0 : 1;
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const readyRef = useRef(false);
  const shown = useRef<boolean | null>(null);
  const labelEl = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), q: new THREE.Quaternion(), e: new THREE.Euler() }), []);

  const isFocused = focusedId === id;
  const dimmed = focusedId !== null && !isFocused;

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  // Label opacity is written straight to the DOM so the rise never triggers a React render.
  const paintLabel = useCallback(() => {
    if (labelEl.current) labelEl.current.style.opacity = String(readyRef.current && !focusedId ? (hovered ? 1 : 0.62) : 0);
  }, [focusedId, hovered]);
  useEffect(paintLabel, [paintLabel]);

  useFrame((_, dt) => {
    const g = outer.current;
    const inn = inner.current;
    if (!g || !inn) return;
    const t = time.current;
    const p = clamp01((t - delay) / ITEM_RISE_DUR);
    // Hide the artefact by its drawables only: the group (and any light inside, e.g. the
    // candle) stays in the scene so the light count, and with it every program, is constant.
    const show = p > 0;
    if (shown.current !== show) {
      shown.current = show;
      inn.traverse((o) => {
        if ((o as THREE.Mesh).isMesh || (o as THREE.Sprite).isSprite) o.visible = show;
      });
    }
    if (p >= 1 && !readyRef.current) {
      readyRef.current = true;
      paintLabel();
    }
    const e = easeOutCubic(p);
    const bob = Math.sin(t * 1.1 + phase) * 0.06 * e * sway;
    const target = tmp.v;
    let s: number;

    if (isFocused) {
      s = focusScale * focusPoint(camera, size, dir === "rtl", target);
    } else if (dimmed) {
      target.set(slot.x * 1.08, slot.y - 0.12 + bob, slot.z - 1.25);
      s = scale * 0.92;
    } else {
      // rise out of the box on an arc, overshoot a touch, then settle and bob
      target.set(
        lerp(slot.x * 0.15, slot.x, e),
        lerp(0.3, slot.y, e) + Math.sin(Math.PI * p) * 0.45 + bob + (hovered ? 0.1 : 0),
        lerp(0, slot.z, e),
      );
      s = scale * lerp(0.35, 1, e) * (hovered ? 1.08 : 1);
    }

    const rising = p < 1 && !focusedId;
    if (rising) {
      g.position.copy(target);
      g.scale.setScalar(s);
    } else {
      const k = isFocused ? 4.5 : 5;
      g.position.x = THREE.MathUtils.damp(g.position.x, target.x, k, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, target.y, k, dt);
      g.position.z = THREE.MathUtils.damp(g.position.z, target.z, k, dt);
      g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, s, k, dt));
    }

    // orientation
    if (isFocused) {
      tmp.e.set(0, Math.sin(t * 0.55) * 0.32 * sway, 0);
      tmp.q.setFromEuler(tmp.e).premultiply(camera.quaternion);
    } else {
      tmp.e.set(
        tilt[0] + Math.sin(t * 0.7 + phase) * 0.05 * sway,
        tilt[1] + Math.sin(t * 0.5 + phase) * 0.14 * sway + (1 - e) * Math.PI * 1.6,
        tilt[2] + Math.sin(t * 0.6 + phase * 2) * 0.04 * sway,
      );
      tmp.q.setFromEuler(tmp.e);
    }
    if (rising) inn.quaternion.copy(tmp.q);
    else inn.quaternion.slerp(tmp.q, 1 - Math.exp(-5 * dt));
  });

  const over = (ev: ThreeEvent<PointerEvent>) => {
    if (!readyRef.current) return; // hidden in the closed box: let the box take the event
    ev.stopPropagation();
    if (!focusedId) setHovered(true);
  };
  const out = () => setHovered(false);
  const click = (ev: ThreeEvent<MouseEvent>) => {
    if (!readyRef.current) return;
    ev.stopPropagation();
    if (dimmed) return;
    setHovered(false);
    onSelect(id);
  };

  return (
    <group ref={outer}>
      <group ref={inner} onPointerOver={over} onPointerOut={out} onClick={click}>
        {children}
      </group>
      <Html center portal={labels as RefObject<HTMLElement>} position={[0, labelY, 0]} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
        <div
          ref={labelEl}
          className="label whitespace-nowrap text-ink opacity-0 transition-opacity duration-700"
        >
          {label}
        </div>
      </Html>
    </group>
  );
}
