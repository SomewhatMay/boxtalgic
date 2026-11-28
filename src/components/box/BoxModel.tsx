"use client";
import { useLocale, useT } from "@/components/i18n/I18nProvider";
import { extend } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { useCursor } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { LID_OPEN_AT, LID_OPEN_DUR, LID_WIGGLE_AT, clamp01, easeOutBack, useCanvasTexture, wrap } from "./helpers";

import { useRevealTime } from "./stage/RevealClock";

export const BOX_W = 2.6;
export const BOX_H = 1.05;
export const BOX_D = 1.8;
const T = 0.065; // wall thickness
const LIP = T + 0.006; // lid overhang (skirt sits outside the walls)
const SKIRT = 0.15;
const LW = BOX_W + LIP * 2;
const LD = BOX_D + LIP * 2;
const OPEN_ANGLE = -1.92; // radians, lid leans back past vertical
const BAND_X = BOX_W / 2 - 0.19; // belly band sits off-centre, clear of the printed panels
const BAND_W = 0.17;

const RoundedBoard = extend(RoundedBoxGeometry);
function Board({ args }: { args: [number, number, number] }) {
  return <RoundedBoard args={[...args, 2, 0.014]} />;
}

function tissue() {
  const sheet = new THREE.PlaneGeometry(2.31, 1.45, 27, 17);
  const p = sheet.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const crease = Math.abs(x + 0.31 * y + 0.17 * Math.sin(4 * y));
    const ridge = Math.exp(-4 * crease) * (0.15 + 0.07 * y);
    p.setZ(i, ridge + 0.042 * Math.sin(4 * y - 2 * x) + 0.022 * Math.cos(6 * x + y));
  }
  sheet.computeVertexNormals();
  return sheet;
}
const foldedSheet = tissue();

function useCardboard() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    const S = 512;
    c.width = c.height = S;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#c29a70";
    ctx.fillRect(0, 0, S, S);
    // soft tonal mottling and a few scuffs (wear), wrapped so the tile repeats cleanly
    for (let i = 0; i < 18; i++) {
      const x = Math.random() * S, y = Math.random() * S, r = 40 + Math.random() * 110;
      const dark = Math.random() > 0.45;
      for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) {
        const g = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        g.addColorStop(0, dark ? "rgba(110,76,44,0.05)" : "rgba(236,206,165,0.06)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r);
      }
    }
    // fibre speckle and longer recycled-paper fibres
    for (let i = 0; i < 22000; i++) {
      const x = Math.random() * S;
      const y = Math.random() * S;
      const d = Math.random();
      ctx.fillStyle = d > 0.5 ? `rgba(110,86,58,${0.07 + Math.random() * 0.12})` : `rgba(255,244,226,${0.06 + Math.random() * 0.1})`;
      ctx.fillRect(x, y, 1 + Math.random() * 6, 1);
    }
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 260; i++) {
      const x = Math.random() * S, y = Math.random() * S, a = Math.random() * Math.PI, l = 6 + Math.random() * 16;
      ctx.strokeStyle = `rgba(${Math.random() > 0.5 ? "90,62,36" : "250,232,205"},${0.12 + Math.random() * 0.14})`;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5 - 2, x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    const outer = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.003, roughness: 0.9, metalness: 0 });
    const inner = new THREE.MeshStandardMaterial({ map: tex, color: "#ded5c6", roughness: 0.95 });
    const edge = document.createElement("canvas");
    edge.width = 512; edge.height = 24;
    const ink = edge.getContext("2d")!;
    ink.fillStyle = "#c7a375"; ink.fillRect(0, 0, 512, 24);
    ink.strokeStyle = "#8e6746"; ink.lineWidth = 2;
    ink.beginPath();
    for (let x = 0; x < 512; x++) ink.lineTo(x, 12 + 7 * Math.sin(x * Math.PI / 5));
    ink.stroke();
    const flute = new THREE.CanvasTexture(edge);
    flute.colorSpace = THREE.SRGBColorSpace;
    const band = new THREE.MeshStandardMaterial({
      color: "#efe4cf", roughness: 0.82, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    return { outer, inner, flute, band };
  }, []);
}

export function BoxModel({ place, ready, opened, onOpen }: { place: string; ready: boolean; opened: boolean; onOpen: () => void }) {
  const time = useRevealTime();
  const root = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  useCursor(hover && ready && !opened);
  const glow = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { power: { value: 0.2 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v; uniform float power; void main(){float d=abs(v.y-.5)*2.; float core=exp(-d*26.); float haze=exp(-d*5.)*(1.-d); gl_FragColor=vec4(mix(vec3(1.,.32,.055),vec3(1.,.87,.58),core), power*(core+.64*haze));}`,
  }), []);
  const seamA = useRef<THREE.PointLight>(null);
  const seamB = useRef<THREE.PointLight>(null);
  const halo3d = useRef<THREE.Sprite>(null);
  const burst = useRef<THREE.SpriteMaterial>(null);
  const halo = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ink = canvas.getContext("2d")!;
    const falloff = ink.createRadialGradient(64, 64, 0, 64, 64, 64);
    falloff.addColorStop(0, "#fff8de");
    falloff.addColorStop(0.18, "rgba(255,222,137,.82)");
    falloff.addColorStop(0.48, "rgba(255,165,73,.27)");
    falloff.addColorStop(1, "rgba(255,141,53,0)");
    ink.fillStyle = falloff; ink.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }, []);
  const { outer, inner, flute, band } = useCardboard();
  useEffect(() => () => {
    glow.dispose(); halo.dispose(); flute.dispose(); outer.map?.dispose(); outer.dispose(); inner.dispose(); band.dispose();
  }, [band, flute, glow, halo, inner, outer]);
  const t = useT();
  const { locale } = useLocale();
  const placeUpper = place.toUpperCase();

  // printed seal on the belly band: brand name running up the band
  const seal = useCanvasTexture(
    200,
    640,
    (ctx, f, w, h) => {
      ctx.strokeStyle = "rgba(17,17,17,0.7)";
      ctx.lineWidth = 3;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = "rgba(17,17,17,0.82)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.font = `italic 86px ${f.serif}`;
      ctx.fillText("boxtalgia", 0, -6, h - 80);
      ctx.restore();
      ctx.font = `22px ${f.mono}`;
      ctx.fillText("Nº 01", w / 2, h - 44);
      ctx.fillText("✦", w / 2, 46);
    },
    "seal",
  );

  const front = useCanvasTexture(
    1024,
    420,
    (ctx, f, w, h) => {
      ctx.fillStyle = "rgba(17,17,17,0.82)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `italic 150px ${f.serif}`;
      ctx.fillText("boxtalgia", w / 2, h * 0.44);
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

  useFrame(({ clock }, dt) => {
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
      const pulse = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 1.8);
      const lift = opened ? 0 : 0.008 * pulse + (hover && ready ? 0.055 : 0);
      root.current.position.y = THREE.MathUtils.damp(root.current.position.y, lift, 7, dt);
      if (burst.current) burst.current.opacity = THREE.MathUtils.smoothstep(t, 0.13, 0.38) * (1 - THREE.MathUtils.smoothstep(t, 0.48, 1.22));
      if (halo3d.current) halo3d.current.visible = t < 1.22;
      // Seam lights fade out by intensity, never by visibility: a change in light count
      // would recompile every lit material mid-reveal.
      const seam = (ready ? 1 : 0.37) * (1 - THREE.MathUtils.smoothstep(t, 0.3, 1.1));
      if (seamA.current) seamA.current.intensity = 0.38 * seam;
      if (seamB.current) seamB.current.intensity = 0.21 * seam;
      glow.uniforms.power.value = (ready ? 0.85 + 0.25 * pulse : 0.36) * (1 - THREE.MathUtils.smoothstep(t, 0.25, 1.05));
    }
  });

  return (
    <group ref={root} onClick={ready && !opened ? onOpen : undefined} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}>
      <group>
        {/* Reflected seam light grazes the stock and reveals the silhouette. */}
        <pointLight ref={seamA} position={[-0.55, BOX_H + 0.19, BOX_D / 2 + 0.49]} intensity={0.14} color="#ffab59" distance={3.6} />
        <pointLight ref={seamB} position={[BOX_W / 2 + 0.36, BOX_H + 0.11, 0.18]} intensity={0.07} color="#ff9d4a" distance={2.8} />
        <sprite ref={halo3d} position={[0, BOX_H + 0.28, 0]} scale={[5.8, 4, 1]} renderOrder={2}>
          <spriteMaterial ref={burst} map={halo} opacity={0} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
        </sprite>
      </group>
      {/* base */}
      <mesh position={[0, T / 2, 0]} material={outer}>
        <Board args={[BOX_W, T, BOX_D]} />
      </mesh>
      <mesh position={[0, T + 0.001, 0]} rotation-x={-Math.PI / 2} material={inner}>
        <planeGeometry args={[BOX_W - 2 * T, BOX_D - 2 * T]} />
      </mesh>
      {/* front / back */}
      <mesh position={[0, BOX_H / 2, BOX_D / 2 - T / 2]} material={outer}>
        <Board args={[BOX_W, BOX_H, T]} />
      </mesh>
      <mesh position={[0, BOX_H / 2, -BOX_D / 2 + T / 2]} material={outer}>
        <Board args={[BOX_W, BOX_H, T]} />
      </mesh>
      {/* sides */}
      <mesh position={[BOX_W / 2 - T / 2, BOX_H / 2, 0]} material={outer}>
        <Board args={[T, BOX_H, BOX_D - 2 * T]} />
      </mesh>
      <mesh position={[-BOX_W / 2 + T / 2, BOX_H / 2, 0]} material={outer}>
        <Board args={[T, BOX_H, BOX_D - 2 * T]} />
      </mesh>
      {/* corrugated flute showing on the cut top edge of every wall */}
      {[[0, BOX_D / 2 - T / 2, 0, BOX_W - T / 2], [0, -BOX_D / 2 + T / 2, 0, BOX_W - T / 2],
        [BOX_W / 2 - T / 2, 0, Math.PI / 2, BOX_D - T / 2], [-BOX_W / 2 + T / 2, 0, Math.PI / 2, BOX_D - T / 2]].map(([x, z, ry, len], i) => (
        <mesh key={i} position={[x, BOX_H + 0.001, z]} rotation={[-Math.PI / 2, 0, ry]}>
          <planeGeometry args={[len, T * 0.78]} />
          <meshStandardMaterial map={flute} roughness={1} />
        </mesh>
      ))}
      {/* paper belly band: base front/back, continues over the lid when closed */}
      <mesh position={[BAND_X, BOX_H / 2 - 0.004, BOX_D / 2 + 0.003]} material={band}>
        <planeGeometry args={[BAND_W, BOX_H - 0.008]} />
      </mesh>
      <mesh position={[BAND_X, BOX_H / 2 - 0.004, -BOX_D / 2 - 0.003]} rotation-y={Math.PI} material={band}>
        <planeGeometry args={[BAND_W, BOX_H - 0.008]} />
      </mesh>
      <mesh position={[BAND_X, (BOX_H - SKIRT) * 0.42, BOX_D / 2 + 0.005]}>
        <planeGeometry args={[BAND_W * 0.86, BAND_W * 0.86 * 3.2]} />
        <meshStandardMaterial map={seal} transparent roughness={0.85} depthWrite={false} />
      </mesh>
      <mesh geometry={foldedSheet} position={[0, 0.81, 0.02]} rotation={[-1.53, 0.025, -0.045]}>
        <meshStandardMaterial color="#f9efdc" roughness={1} side={THREE.DoubleSide} />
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
            <Board args={[LW, T, LD]} />
          </mesh>
          <mesh position={[0, T + 0.002, LD / 2]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[LW * 0.86, LW * 0.86 * (720 / 1024)]} />
            <meshStandardMaterial map={top} transparent roughness={0.9} depthWrite={false} />
          </mesh>
          <mesh position={[0, -0.002, LD / 2]} rotation-x={Math.PI / 2}>
            <planeGeometry args={[LW * 0.8, LW * 0.8 * (720 / 1024)]} />
            <meshStandardMaterial map={underside} transparent roughness={0.9} depthWrite={false} />
          </mesh>
          <group position-y={T - SKIRT}>
            <mesh position={[0, 0, LD + 0.002]} material={glow}>
              <planeGeometry args={[LW - 0.018, 0.36]} />
            </mesh>
            {[-1, 1].map(sign => <mesh key={sign} position={[sign * (LW / 2 + 0.002), 0, LD / 2]} rotation-y={sign * Math.PI / 2} material={glow}>
              <planeGeometry args={[LD, 0.36]} />
            </mesh>)}
          </group>
          {/* belly band over the lid top and down the front skirt */}
          <mesh position={[BAND_X, T + 0.004, LD / 2]} rotation-x={-Math.PI / 2} material={band}>
            <planeGeometry args={[BAND_W, LD]} />
          </mesh>
          <mesh position={[BAND_X, T - SKIRT / 2, LD + 0.004]} material={band}>
            <planeGeometry args={[BAND_W, SKIRT]} />
          </mesh>
          {/* skirts (front + sides; back is the hinge) */}
          <mesh position={[0, T - SKIRT / 2, LD - T / 2]} material={outer}>
            <Board args={[LW, SKIRT, T]} />
          </mesh>
          <mesh position={[LW / 2 - T / 2, T - SKIRT / 2, LD / 2]} material={outer}>
            <Board args={[T, SKIRT, LD - 2 * T]} />
          </mesh>
          <mesh position={[-LW / 2 + T / 2, T - SKIRT / 2, LD / 2]} material={outer}>
            <Board args={[T, SKIRT, LD - 2 * T]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
