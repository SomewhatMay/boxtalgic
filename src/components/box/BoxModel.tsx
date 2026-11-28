"use client";
import { useLocale, useT } from "@/components/i18n/I18nProvider";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { LID_OPEN_AT, LID_OPEN_DUR, LID_WIGGLE_AT, clamp01, easeOutBack, useCanvasTexture, wrap } from "./helpers";

import { useRevealTime } from "./stage/RevealClock";

export const BOX_W = 2.6;
export const BOX_H = 1.05;
export const BOX_D = 1.8;
const T = 0.05; // wall thickness
const LIP = T + 0.006; // lid overhang (skirt sits outside the walls)
const SKIRT = 0.2;
const LW = BOX_W + LIP * 2;
const LD = BOX_D + LIP * 2;
const OPEN_ANGLE = -1.92; // radians, lid leans back past vertical

function useCardboard() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#d6c3a6";
    ctx.fillRect(0, 0, 256, 256);
    // fibre speckle
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const d = Math.random();
      ctx.fillStyle = d > 0.5 ? `rgba(120,100,70,${0.05 + Math.random() * 0.06})` : `rgba(255,255,255,${0.08 + Math.random() * 0.1})`;
      ctx.fillRect(x, y, 1 + Math.random() * 2.5, 1);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    const outer = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, metalness: 0 });
    const inner = new THREE.MeshStandardMaterial({ map: tex, color: "#ded5c6", roughness: 0.95 });
    return { outer, inner };
  }, []);
}

export function BoxModel({ place, focused }: { place: string; focused: boolean }) {
  const time = useRevealTime();
  const root = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const { outer, inner } = useCardboard();
  const t = useT();
  const { locale } = useLocale();
  const placeUpper = place.toUpperCase();

  const front = useCanvasTexture(
    1024,
    420,
    (ctx, f, w, h) => {
      ctx.fillStyle = "rgba(17,17,17,0.82)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `italic 150px ${f.serif}`;
      ctx.fillText("boxtalgic", w / 2, h * 0.44);
      ctx.font = `30px ${f.mono}`;
      ctx.fillText(t("box.canvas.home", { place: placeUpper }), w / 2, h * 0.78);
      ctx.fillRect(w / 2 - 220, h * 0.64, 440, 2);
    },
    `${locale}:${placeUpper}`,
  );

  const top = useCanvasTexture(
    1024,
    720,
    (ctx, f, w, h) => {
      ctx.strokeStyle = "rgba(17,17,17,0.55)";
      ctx.lineWidth = 3;
      ctx.strokeRect(60, 60, w - 120, h - 120);
      ctx.fillStyle = "rgba(17,17,17,0.75)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `30px ${f.mono}`;
      ctx.fillText(t("box.canvas.handle"), w / 2, h * 0.3);
      ctx.font = `italic 120px ${f.serif}`;
      ctx.fillText(place, w / 2, h * 0.52);
      ctx.font = `30px ${f.mono}`;
      ctx.fillText(t("box.canvas.thisSideUp"), w / 2, h * 0.74);
    },
    `${locale}:${place}`,
  );

  const underside = useCanvasTexture(
    1024,
    720,
    (ctx, f, w, h) => {
      ctx.fillStyle = "rgba(17,17,17,0.85)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `italic 150px ${f.serif}`;
      ctx.fillText(t("box.canvas.welcome"), w / 2, h * 0.46, w - 60);
      ctx.font = `28px ${f.mono}`;
      const lines = wrap(ctx, t("box.canvas.packed", { place: placeUpper }), w - 200);
      lines.forEach((l, i) => ctx.fillText(l, w / 2, h * 0.66 + i * 40));
    },
    `${locale}:${placeUpper}`,
  );

  useFrame((_, dt) => {
    const t = time.current;
    if (lid.current) {
      let a = 0;
      if (t >= LID_OPEN_AT) a = OPEN_ANGLE * easeOutBack(clamp01((t - LID_OPEN_AT) / LID_OPEN_DUR), 1.1);
      else if (t >= LID_WIGGLE_AT) {
        // anticipation: the lid lifts a crack, something pushes from inside
        const q = (t - LID_WIGGLE_AT) / (LID_OPEN_AT - LID_WIGGLE_AT);
        a = -0.07 * Math.sin(Math.PI * q) * (1 + 0.4 * Math.sin(q * 30));
      }
      lid.current.rotation.x = a;
    }
    if (root.current) {
      const g = root.current;
      // in focus mode the box sinks back into the dark
      const ty = focused ? -12 : 0;
      const tz = focused ? -2.2 : 0;
      const ts = focused ? 0.8 : 1;
      g.position.y = THREE.MathUtils.damp(g.position.y, ty, 3, dt);
      g.position.z = THREE.MathUtils.damp(g.position.z, tz, 3, dt);
      const s = THREE.MathUtils.damp(g.scale.x, ts, 3, dt);
      g.scale.setScalar(s);
      g.visible = !focused || g.position.y > -7;
    }
  });

  return (
    <group ref={root}>
      {/* base */}
      <mesh position={[0, T / 2, 0]} material={outer}>
        <boxGeometry args={[BOX_W, T, BOX_D]} />
      </mesh>
      <mesh position={[0, T + 0.001, 0]} rotation-x={-Math.PI / 2} material={inner}>
        <planeGeometry args={[BOX_W - 2 * T, BOX_D - 2 * T]} />
      </mesh>
      {/* front / back */}
      <mesh position={[0, BOX_H / 2, BOX_D / 2 - T / 2]} material={outer}>
        <boxGeometry args={[BOX_W, BOX_H, T]} />
      </mesh>
      <mesh position={[0, BOX_H / 2, -BOX_D / 2 + T / 2]} material={outer}>
        <boxGeometry args={[BOX_W, BOX_H, T]} />
      </mesh>
      {/* sides */}
      <mesh position={[BOX_W / 2 - T / 2, BOX_H / 2, 0]} material={outer}>
        <boxGeometry args={[T, BOX_H, BOX_D - 2 * T]} />
      </mesh>
      <mesh position={[-BOX_W / 2 + T / 2, BOX_H / 2, 0]} material={outer}>
        <boxGeometry args={[T, BOX_H, BOX_D - 2 * T]} />
      </mesh>
      {/* The folded edges of the tissue peek through as the lid lifts. */}
      <mesh position={[-0.12, 0.78, -0.02]} rotation={[-1.34, 0.06, -0.06]}>
        <planeGeometry args={[2.2, 1.15]} />
        <meshStandardMaterial color="#fff4df" roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.08, 0.77, 0.17]} rotation={[-1.88, 0.09, 0.08]}>
        <planeGeometry args={[2.16, 0.99]} />
        <meshStandardMaterial color="#eee0cb" roughness={1} side={THREE.DoubleSide} />
      </mesh>
      {/* front print, sits below the lid skirt */}
      <mesh position={[0, (BOX_H - SKIRT) / 2, BOX_D / 2 + 0.002]}>
        <planeGeometry args={[BOX_W * 0.62, BOX_W * 0.62 * (420 / 1024)]} />
        <meshStandardMaterial map={front} transparent roughness={0.9} depthWrite={false} />
      </mesh>

      {/* lid, hinged on the back top edge */}
      <group ref={lid} position={[0, BOX_H, -BOX_D / 2 - LIP]}>
        <group>
          <mesh position={[0, T / 2, LD / 2]} material={outer}>
            <boxGeometry args={[LW, T, LD]} />
          </mesh>
          <mesh position={[0, T + 0.002, LD / 2]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[LW * 0.86, LW * 0.86 * (720 / 1024)]} />
            <meshStandardMaterial map={top} transparent roughness={0.9} depthWrite={false} />
          </mesh>
          <mesh position={[0, -0.002, LD / 2]} rotation-x={Math.PI / 2}>
            <planeGeometry args={[LW * 0.8, LW * 0.8 * (720 / 1024)]} />
            <meshStandardMaterial map={underside} transparent roughness={0.9} depthWrite={false} />
          </mesh>
          {/* skirts (front + sides; back is the hinge) */}
          <mesh position={[0, T - SKIRT / 2, LD - T / 2]} material={outer}>
            <boxGeometry args={[LW, SKIRT, T]} />
          </mesh>
          <mesh position={[LW / 2 - T / 2, T - SKIRT / 2, LD / 2]} material={outer}>
            <boxGeometry args={[T, SKIRT, LD - 2 * T]} />
          </mesh>
          <mesh position={[-LW / 2 + T / 2, T - SKIRT / 2, LD / 2]} material={outer}>
            <boxGeometry args={[T, SKIRT, LD - 2 * T]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
