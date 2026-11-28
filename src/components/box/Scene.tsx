"use client";
import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { memo, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { Box } from "@/lib/types";
import { Artefact } from "./Artefact";
import { CandleJar, RecipeCard, SpiceJars, StampCard } from "./Artefacts";
import { BoxModel } from "./BoxModel";
import { RevealClock, useRevealTime } from "./stage/RevealClock";
import { FocusLens } from "./stage/FocusLens";
import { Tabletop } from "./stage/Tabletop";
import { revealDoneAt, FIRST_ITEM_AT, ITEM_STAGGER, type ArtefactKind, type Item } from "./helpers";

const LINEN = new THREE.Color("#f6f5f2");
const FLASH = new THREE.Color("#fff2cc");

const FOCUS_SCALE: Record<ArtefactKind, number> = { recipe: 1.28, spices: 1.75, stamp: 1.42, candle: 1.45 };
const LABEL_Y: Record<ArtefactKind, number> = { recipe: -0.95, spices: -0.5, stamp: -0.78, candle: -0.55 };
const TILTS: [number, number, number][] = [
  [-0.05, 0.22, 0.06],
  [0.12, -0.1, 0],
  [-0.02, -0.12, -0.07],
  [0.02, 0.15, 0.05],
  [0.1, -0.2, 0],
  [-0.04, 0.1, -0.05],
];

// Count slow frames over a short window so a single upload cannot lower quality.
// The DPR lives in Scene state: a Canvas `dpr` range is re-applied on every Scene render, which
// snapped the canvas back to full size (a resize and render-target reallocation) on the open click.
function AdaptiveResolution({ setDpr }: { setDpr: (dpr: number) => void }) {
  const samples = useRef({ frames: 0, slow: 0 });
  useFrame(({ viewport }, dt) => {
    if (viewport.dpr <= 0.75 || dt <= 0) return;
    const window = samples.current;
    window.frames++;
    if (dt > 1 / 32) window.slow++;
    if (window.frames < 8) return;
    if (window.slow >= 3) setDpr(viewport.dpr > 1 ? 1 : 0.75);
    window.frames = window.slow = 0;
  });
  return null;
}

function isPortrait(size: { width: number; height: number }) {
  return size.width / size.height < 0.9;
}

/** Landscape camera distance: narrower landscape screens pull back so the arch clears the header and summary. */
function landscapeDist(size: { width: number; height: number }) {
  const aspect = size.width / size.height;
  return 9.2 * Math.max(1, Math.pow(1.6 / aspect, 0.8));
}

function CameraRig({ focused }: { focused: boolean }) {
  const size = useThree((s) => s.size);
  const time = useRevealTime();
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, dt) => {
    const cam = state.camera;
    const portrait = isPortrait(size);
    const dolly = Math.exp(-time.current * 0.8);
    // portrait: the closed box must fit the narrow frame, so the dolly is shallower
    const baseZ = portrait ? 15 - 2.6 * dolly : landscapeDist(size) - 2.3 * dolly;
    const baseY = portrait ? 3.4 : 2.9;
    const px = focused ? 0 : portrait ? 0.5 + dolly * 0.9 + state.pointer.x * 0.2 : 1.15 + dolly * 1.85 + state.pointer.x * 0.35;
    const py = focused ? 0 : state.pointer.y * 0.18;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, px, 2, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, baseY + py, 2, dt);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, baseZ, 0.9, dt); // slow dolly-out on load
    look.set(0, THREE.MathUtils.lerp(portrait ? 2.2 : 1.94, 0.66, dolly), 0);
    cam.lookAt(look);
  });
  return null;
}

function Atmosphere() {
  const bg = useRef<THREE.Color>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const time = useRevealTime();
  useFrame(({ scene, camera }) => {
    const t = time.current;
    if (scene.fog instanceof THREE.Fog) {
      // fog only fades the far tabletop; keep it behind the box at any camera distance
      const d = camera.position.length();
      scene.fog.near = d + 1;
      scene.fog.far = d + 13;
    }
    // Light floods out of the lid fast (warm white), then settles to linen.
    const lit = THREE.MathUtils.smoothstep(t, 0.06, 0.32);
    const flash = lit * (1 - THREE.MathUtils.smoothstep(t, 0.55, 1.7));
    bg.current?.copy(LINEN).lerp(FLASH, flash).multiplyScalar(lit);
    if (bg.current && scene.fog instanceof THREE.Fog) scene.fog.color.copy(bg.current);
    if (ambient.current) ambient.current.intensity = 0.7 * lit;
    if (key.current) key.current.intensity = 1.6 * lit + 3.2 * flash;
    if (rim.current) rim.current.intensity = 1.6 * lit;
    scene.environmentIntensity = lit;
  });
  return (
    <>
      <color ref={bg} attach="background" args={["#000000"]} />
      <fog attach="fog" args={["#f6f5f2", 10, 22]} />
      <ambientLight ref={ambient} intensity={0.7} />
      <directionalLight ref={key} color="#fff0d9" position={[-3.5, 6, 5]} intensity={1.6} />
      <directionalLight ref={rim} color="#fff3dc" position={[4, 3, -4]} intensity={1.6} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
        <Lightformer form="rect" intensity={0.8} position={[6, 2, -2]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
        <Lightformer form="ring" intensity={1.5} position={[2, 3, 8]} scale={3} />
      </Environment>
    </>
  );
}

function useSlots(n: number) {
  const size = useThree((s) => s.size);
  return useMemo(() => {
    const aspect = size.width / size.height;
    const portrait = isPortrait(size);
    const slots: THREE.Vector3[] = [];
    if (!portrait) {
      // visible width at the box (fov 32)
      const vw = 2 * landscapeDist(size) * Math.tan((16 * Math.PI) / 180) * aspect;
      const span = Math.min(7.4, vw * 0.8);
      for (let i = 0; i < n; i++) {
        const xn = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
        // gentle arch: centre items ride higher so they clear the open lid
        slots.push(new THREE.Vector3((xn * span) / 2, 3.04 + 0.82 * (1 - xn * xn) + (i % 2 ? 0.12 : -0.04), 0.35 - 0.8 * xn * xn));
      }
      return { slots, itemScale: span < 6 ? 0.85 : 1 };
    }
    const vw = 2 * 15 * Math.tan((16 * Math.PI) / 180) * aspect;
    const top = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const row = i < top ? 0 : 1;
      const count = row === 0 ? top : n - top;
      const j = row === 0 ? i : i - top;
      const span = Math.min(4.2, vw * 0.6);
      const xn = count === 1 ? 0 : (j / (count - 1)) * 2 - 1;
      slots.push(new THREE.Vector3((xn * span) / 2, row === 0 ? 4.98 : 3.55, 0.1));
    }
    return { slots, itemScale: 0.72 };
  }, [n, size]);
}

function RecipePiece({ box, kind }: { box: Box; kind: "recipe" | "spices" }) {
  const [shown, setShown] = useState(box);
  const group = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!group.current) return;
    const changing = shown.recipe !== box.recipe || shown.spices !== box.spices;
    const target = changing ? 0 : 1;
    const step = Math.min(dt, 0.06) / 0.21;
    const current = group.current.scale.x;
    const next = current + THREE.MathUtils.clamp(target - current, -step, step);
    group.current.scale.setScalar(next);
    group.current.rotation.y = (1 - next) * 0.48;
    if (changing && next === 0) setShown(box);
  });
  return (
    <group ref={group}>
      {kind === "recipe" ? <RecipeCard recipe={shown.recipe} /> : <SpiceJars spices={shown.spices} />}
    </group>
  );
}

// Memoised: opening the box re-renders Scene, and the artefacts do not depend on it.
const Artefacts = memo(function Artefacts({ box, items, focusedId, onSelect, labels }: SceneProps) {
  const { slots, itemScale } = useSlots(items.length);
  return (
    <>
      {items.map((it, i) => (
        <Artefact
          key={it.id}
          id={it.id}
          label={it.label}
          slot={slots[i]}
          delay={FIRST_ITEM_AT + i * ITEM_STAGGER}
          scale={itemScale}
          focusScale={FOCUS_SCALE[it.kind]}
          labelY={LABEL_Y[it.kind]}
          tilt={TILTS[i % TILTS.length]}
          phase={i * 1.37}
          focusedId={focusedId}
          onSelect={onSelect}
          labels={labels}
        >
          {(it.kind === "recipe" || it.kind === "spices") && <RecipePiece kind={it.kind} box={box} />}
          {it.kind === "stamp" && <StampCard stamp={box.stamps[it.stampIndex ?? 0]} />}
          {it.kind === "candle" && <CandleJar candle={box.candle} />}
        </Artefact>
      ))}
    </>
  );
});

type SceneProps = {
  labels: RefObject<HTMLDivElement | null>;
  box: Box;
  items: Item[];
  focusedId: string | null;
  onSelect: (id: string) => void;
};

export default function Scene(props: SceneProps & { onClear: () => void; onDone: () => void; onOpen: () => void; onReady: () => void; onProgress?: (p: number) => void; ready: boolean; opened: boolean }) {
  const focused = props.focusedId !== null;
  const [dpr, setDpr] = useState(() => Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)));
  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 32, position: [1.2, 3.1, 8.3], near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.transmissionResolutionScale = 0.5;
        gl.toneMapping = THREE.NeutralToneMapping; // keeps paper whites white (ACES greys them)
      }}
      onPointerMissed={props.onClear}
    >
      <RevealClock opened={props.opened} onReady={props.onReady} onProgress={props.onProgress} box={props.box} duration={revealDoneAt(props.items.length)} onDone={props.onDone}>
        {/* Sample only after warm-up: compile frames are slow by design and must not cost resolution. */}
        {props.ready && <AdaptiveResolution setDpr={setDpr} />}
        <Atmosphere />
        <CameraRig focused={focused} />
        <BoxModel ready={props.ready} opened={props.opened} onOpen={props.onOpen} place={props.box.place} />
        <Artefacts box={props.box} items={props.items} focusedId={props.focusedId} onSelect={props.onSelect} labels={props.labels} />
        <Tabletop />
        <FocusLens focused={focused} />
      </RevealClock>
    </Canvas>
  );
}
