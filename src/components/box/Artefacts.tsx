"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Candle as CandleT, Recipe, Spice, Stamp as StampT } from "@/lib/types";
import { commonsThumb, useCanvasTexture, wrap } from "./helpers";

const PAPER = "#fbfaf7";

// ---------------------------------------------------------------- recipe card
export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const W = 1.0;
  const H = 1.36;
  const tex = useCanvasTexture(
    1000,
    1360,
    (ctx, f, w, h) => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#dadad6";
      ctx.lineWidth = 3;
      ctx.strokeRect(48, 48, w - 96, h - 96);
      ctx.fillStyle = "#6e6e6e";
      ctx.font = `30px ${f.mono}`;
      ctx.fillText("RECIPE  ·  N° 01", 96, 140);
      ctx.fillStyle = "#111";
      ctx.font = `104px ${f.serif}`;
      let y = 270;
      for (const l of wrap(ctx, recipe.title, w - 192).slice(0, 3)) {
        ctx.fillText(l, 96, y);
        y += 100;
      }
      ctx.fillStyle = "#111";
      ctx.fillRect(96, y - 30, w - 192, 2);
      y += 50;
      ctx.font = `italic 44px ${f.serif}`;
      ctx.fillStyle = "#333";
      for (const l of wrap(ctx, recipe.story, w - 192).slice(0, 4)) {
        ctx.fillText(l, 96, y);
        y += 54;
      }
      y += 40;
      ctx.fillStyle = "#6e6e6e";
      ctx.font = `28px ${f.mono}`;
      ctx.fillText("YOU'LL NEED", 96, y);
      y += 56;
      ctx.fillStyle = "#111";
      ctx.font = `32px ${f.sans}`;
      for (const it of recipe.ingredientsToBuy.slice(0, 6)) {
        if (y > h - 150) break;
        ctx.fillText(`—  ${it}`, 96, y);
        y += 50;
      }
      ctx.fillStyle = "#6e6e6e";
      ctx.font = `26px ${f.mono}`;
      ctx.fillText("BOXTALGIC", 96, h - 96);
    },
    JSON.stringify([recipe.title, recipe.story, recipe.ingredientsToBuy]),
  );
  const mats = useMemo(() => {
    const edge = new THREE.MeshPhysicalMaterial({ color: PAPER, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.15 });
    const face = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12 });
    const back = new THREE.MeshPhysicalMaterial({ color: "#f2f0eb", roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.15 });
    return [edge, edge, edge, edge, face, back];
  }, [tex]);
  return (
    <mesh material={mats}>
      <boxGeometry args={[W, H, 0.014]} />
    </mesh>
  );
}

// ---------------------------------------------------------------- spice jars
function spiceColor(name: string, i: number) {
  const n = name.toLowerCase();
  if (/paprika|chil|cayenne|sumac|pepper flake|aleppo|berbere/.test(n)) return "#9e3b24";
  if (/mustard|turmeric|saffron|curry|fenugreek|ginger/.test(n)) return "#c89b2c";
  if (/oregano|thyme|basil|herb|mint|parsley|za.?atar|bay|dill|sage|rosemary|tea/.test(n)) return "#6f7442";
  if (/cumin|cinnamon|clove|nutmeg|coffee|pepper|allspice|cocoa|cardamom|anise/.test(n)) return "#6b4a2f";
  if (/salt|sesame|sugar|garlic|onion/.test(n)) return "#e7e0d2";
  return ["#b8864b", "#8a5a3a", "#c2a878"][i % 3];
}

function Jar({ color, position, height = 0.42 }: { color: string; position: [number, number, number]; height?: number }) {
  const r = 0.16;
  return (
    <group position={position}>
      {/* spice fill */}
      <mesh position={[0, height * 0.36, 0]}>
        <cylinderGeometry args={[r * 0.9, r * 0.9, height * 0.68, 32]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
      {/* glass */}
      <mesh position={[0, height / 2, 0]} renderOrder={2}>
        <cylinderGeometry args={[r, r, height, 40, 1, true]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.28} roughness={0.05} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.004, 0]}>
        <cylinderGeometry args={[r, r, 0.008, 40]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.4} roughness={0.1} />
      </mesh>
      {/* paper band */}
      <mesh position={[0, height * 0.42, 0]}>
        <cylinderGeometry args={[r + 0.003, r + 0.003, height * 0.32, 40, 1, true]} />
        <meshStandardMaterial color={PAPER} roughness={0.85} />
      </mesh>
      <mesh position={[0, height * 0.42, 0]}>
        <cylinderGeometry args={[r + 0.0045, r + 0.0045, 0.012, 40, 1, true]} />
        <meshStandardMaterial color="#111" roughness={0.6} />
      </mesh>
      {/* cap */}
      <mesh position={[0, height + 0.045, 0]}>
        <cylinderGeometry args={[r + 0.012, r + 0.012, 0.09, 40]} />
        <meshStandardMaterial color="#141414" roughness={0.45} metalness={0.2} />
      </mesh>
    </group>
  );
}

export function SpiceJars({ spices }: { spices: Spice[] }) {
  const shown = spices.slice(0, 3);
  const layouts: [number, number, number][][] = [
    [[0, 0, 0]],
    [
      [-0.2, 0, 0.05],
      [0.2, 0, -0.05],
    ],
    [
      [-0.24, 0, 0.12],
      [0.24, 0, 0.12],
      [0, 0, -0.18],
    ],
  ];
  const pos = layouts[Math.max(0, shown.length - 1)];
  return (
    <group position={[0, -0.27, 0]}>
      {/* invisible hit area so clicks between jars still land */}
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[0.9, 0.6, 0.6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {shown.map((s, i) => (
        <Jar key={s.name + i} color={spiceColor(s.name, i)} position={pos[i]} height={i === 2 ? 0.5 : 0.42 - i * 0.04} />
      ))}
    </group>
  );
}

// ---------------------------------------------------------------- stamp
function perforatedShape(w: number, h: number, r: number, step: number) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const corners: [number, number][] = [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ];
  s.moveTo(...corners[0]);
  for (let e = 0; e < 4; e++) {
    const [ax, ay] = corners[e];
    const [bx, by] = corners[(e + 1) % 4];
    const len = Math.hypot(bx - ax, by - ay);
    const dx = (bx - ax) / len;
    const dy = (by - ay) / len;
    const theta = Math.atan2(dy, dx);
    const n = Math.max(3, Math.round(len / step));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const cx = ax + (bx - ax) * t;
      const cy = ay + (by - ay) * t;
      s.lineTo(cx - dx * r, cy - dy * r);
      // bite inward (left of travel direction for a CCW outline)
      s.absarc(cx, cy, r, theta + Math.PI, theta, true);
    }
    s.lineTo(bx, by);
  }
  return s;
}

type StampTex = { tex: THREE.Texture | null; aspect: number; failed: boolean };

function useStampTexture(url?: string): StampTex {
  const [state, setState] = useState<StampTex>({ tex: null, aspect: 0.82, failed: !url });
  useEffect(() => {
    if (!url) return;
    let alive = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const candidates = [commonsThumb(url), url].filter(Boolean) as string[];
    const tryAt = (i: number) => {
      if (i >= candidates.length) {
        if (alive) setState((s) => ({ ...s, failed: true }));
        return;
      }
      loader.load(
        candidates[i],
        (tex) => {
          loaded = tex;
          if (!alive) return tex.dispose();
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 8;
          const img = tex.image as HTMLImageElement;
          setState({ tex, aspect: img.width / img.height || 0.82, failed: false });
        },
        undefined,
        () => tryAt(i + 1),
      );
    };
    tryAt(0);
    return () => {
      alive = false;
      loaded?.dispose();
    };
  }, [url]);
  return state;
}

export function StampCard({ stamp }: { stamp: StampT }) {
  const { tex, aspect, failed } = useStampTexture(stamp.imageUrl);
  const placeholder = useCanvasTexture(
    640,
    780,
    (ctx, f, w, h) => {
      ctx.fillStyle = "#ededed";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 30, w - 60, h - 60);
      ctx.fillStyle = "#6e6e6e";
      ctx.font = `26px ${f.mono}`;
      ctx.textAlign = "center";
      ctx.fillText("POSTAGE", w / 2, 100);
      ctx.fillStyle = "#111";
      ctx.font = `italic 64px ${f.serif}`;
      wrap(ctx, stamp.title, w - 120)
        .slice(0, 4)
        .forEach((l, i) => ctx.fillText(l, w / 2, h / 2 - 40 + i * 70));
    },
    stamp.title,
  );
  const useImg = tex && !failed;
  const a = useImg ? aspect : 640 / 780;
  const MAX = 0.95;
  const iw = a >= 1 ? MAX : MAX * a;
  const ih = a >= 1 ? MAX / a : MAX;
  const m = 0.07;
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(perforatedShape(iw + 2 * m, ih + 2 * m, 0.022, 0.07), {
      depth: 0.008,
      bevelEnabled: false,
      curveSegments: 6,
    });
    g.translate(0, 0, -0.004);
    return g;
  }, [iw, ih]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <group>
      <mesh geometry={geo}>
        <meshStandardMaterial color={PAPER} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0, 0.0045]}>
        <planeGeometry args={[iw, ih]} />
        <meshStandardMaterial map={useImg ? tex : placeholder} roughness={0.65} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------- candle
export function CandleJar({ candle }: { candle: CandleT }) {
  const flame = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);

  const vessel = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.29, 0),
      new THREE.Vector2(0.305, 0.015),
      new THREE.Vector2(0.32, 0.58),
      new THREE.Vector2(0.315, 0.6),
      new THREE.Vector2(0.295, 0.6),
      new THREE.Vector2(0.28, 0.06),
      new THREE.Vector2(0, 0.06),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);
  useEffect(() => () => vessel.dispose(), [vessel]);

  const band = useCanvasTexture(
    1024,
    300,
    (ctx, f, w, h) => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      ctx.textAlign = "center";
      ctx.fillStyle = "#6e6e6e";
      ctx.font = `24px ${f.mono}`;
      ctx.fillText("BOXTALGIC  ·  CANDLE", w / 2, 70);
      ctx.fillStyle = "#111";
      ctx.font = `italic 78px ${f.serif}`;
      ctx.fillText(candle.name, w / 2, 170, w - 80);
      ctx.fillStyle = "#6e6e6e";
      ctx.font = `22px ${f.mono}`;
      ctx.fillText([...candle.notes.top, ...candle.notes.base].slice(0, 3).join("  ·  ").toUpperCase(), w / 2, 240, w - 80);
    },
    candle.name + candle.notes.top.join() + candle.notes.base.join(),
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const n = Math.sin(t * 13) * 0.5 + Math.sin(t * 7.3 + 1) * 0.3 + Math.sin(t * 23.1) * 0.2;
    if (flame.current) {
      flame.current.scale.set(1 - n * 0.06, 2.3 + n * 0.35, 1 - n * 0.06);
      flame.current.position.x = Math.sin(t * 3.1) * 0.004;
    }
    if (glow.current) glow.current.scale.setScalar(1 + n * 0.12);
    if (light.current) light.current.intensity = 1.1 + n * 0.35;
  });

  return (
    <group position={[0, -0.34, 0]}>
      <mesh geometry={vessel}>
        <meshStandardMaterial color="#1b1a19" roughness={0.55} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>
      {/* label band (front segment) */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.3197, 0.3127, 0.22, 48, 1, true, -0.8, 1.6]} />
        <meshStandardMaterial map={band} roughness={0.85} />
      </mesh>
      {/* wax */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.283, 0.283, 0.03, 48]} />
        <meshStandardMaterial color="#f1eadc" roughness={0.6} />
      </mesh>
      {/* wick */}
      <mesh position={[0, 0.54, 0]}>
        <cylinderGeometry args={[0.007, 0.007, 0.06, 8]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      {/* flame */}
      <mesh ref={flame} position={[0, 0.6, 0]}>
        <sphereGeometry args={[0.028, 16, 16]} />
        <meshBasicMaterial color="#ffe2b0" toneMapped={false} />
      </mesh>
      <mesh ref={glow} position={[0, 0.61, 0]}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshBasicMaterial color="#ffad5c" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={[0, 0.72, 0.05]} color="#ffb36b" intensity={1.1} distance={2.4} decay={2} />
    </group>
  );
}
