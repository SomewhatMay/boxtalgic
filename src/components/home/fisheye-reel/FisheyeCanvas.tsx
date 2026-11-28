"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { MathUtils, type Mesh, PerspectiveCamera, PlaneGeometry, ShaderMaterial, type Texture, Vector4 } from "three";
import { SITE_NAME } from "@/components/site/nav";
import { REEL_FRAMES } from "@/lib/reel";
import { FILM, REEL_GL, type ReelLayout, wrap } from "./config";
import { fragmentShader, vertexShader } from "./shaders";
import { coverFit, loadPhoto, makePlaceholderPhoto, makeTileTexture } from "./textures";

export type ReelController = {
  target: number; // px along the strip
  current: number;
  velocity: number; // px per frame, smoothed
  invalidate: () => void; // request a frame (paused / demand mode)
};

type Props = {
  layout: ReelLayout;
  controller: RefObject<ReelController>;
  running: boolean; // in view
  paused: boolean;
  mobile: boolean;
  progress: MotionValue<number>;
  onActiveChange: (index: number) => void;
};

/** Decorative WebGL layer; all content is mirrored in HTML by FisheyeReel. */
export default function FisheyeCanvas(props: Props) {
  const frameloop = !props.running ? "never" : props.paused ? "demand" : "always";
  return (
    <Canvas
      aria-hidden
      flat
      dpr={[1, REEL_GL.DPR_MAX]}
      frameloop={frameloop}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: REEL_GL.FOV, near: 1, far: 20000, position: [0, 0, 1000] }}
      style={{ width: "100%", height: "100%" }}
    >
      <Strip {...props} />
    </Canvas>
  );
}

type Textures = { tiles: Texture[]; photos: Texture[]; covers: Array<[number, number, number, number]> };

function useReelTextures(layout: ReelLayout, dpr: number): Textures | null {
  const [textures, setTextures] = useState<Textures | null>(null);
  useEffect(() => {
    let cancelled = false;
    let built: Textures | null = null;
    (async () => {
      await document.fonts.ready; // edge print uses the site's mono font
      const placeholder = makePlaceholderPhoto();
      const loaded = await Promise.all(REEL_FRAMES.map(loadPhoto));
      const photos = loaded.map((t) => t ?? placeholder);
      built = {
        tiles: REEL_FRAMES.map((_, i) => makeTileTexture(i, layout, SITE_NAME, dpr)),
        photos,
        covers: photos.map(coverFit),
      };
      if (cancelled) dispose(built);
      else setTextures(built);
    })().catch((error: unknown) => console.error("[reel] texture setup failed", error));
    return () => {
      cancelled = true;
      if (built) dispose(built);
    };
  }, [layout, dpr]);
  return textures;
}

function dispose(t: Textures) {
  new Set([...t.tiles, ...t.photos]).forEach((texture) => texture.dispose());
}

function Strip({ layout, controller, paused, mobile, progress, onActiveChange }: Props) {
  const { camera, invalidate, viewport } = useThree();
  const textures = useReelTextures(layout, Math.min(viewport.dpr, REEL_GL.DPR_MAX));
  const meshes = useRef<Array<Mesh | null>>([]);
  const lastActive = useRef(-1);

  // Camera distance so 1 world unit = 1 CSS px at z = 0.
  useEffect(() => {
    const cam = camera as PerspectiveCamera;
    cam.position.z = layout.canvasH / 2 / Math.tan(MathUtils.degToRad(REEL_GL.FOV / 2));
    cam.updateProjectionMatrix();
    controller.current.invalidate = invalidate;
    invalidate();
  }, [camera, layout, controller, invalidate]);

  const [segX, segY] = REEL_GL.SEGMENTS[mobile ? "mobile" : "desktop"];
  const geometry = useMemo(
    () => new PlaneGeometry(layout.tileW, layout.bandH, segX, segY),
    [layout.tileW, layout.bandH, segX, segY],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  const shared = useMemo(
    () => ({
      uCurve: { value: REEL_GL.CURVE_BASE as number },
      uBend: { value: 0 },
      uViewportWidth: { value: 1 },
      uVelocity: { value: 0 },
      uTime: { value: 0 },
      uBlur: { value: REEL_GL.BLUR },
      uGrain: { value: REEL_GL.GRAIN },
    }),
    [],
  );
  useEffect(() => {
    const bend = REEL_GL.BEND * layout.canvasW * 0.5;
    const camZ = layout.canvasH / 2 / Math.tan(MathUtils.degToRad(REEL_GL.FOV / 2));
    // Pushed-back edges shrink toward the centre, so the lens must span the wider world
    // width that projects to the screen edge — otherwise tiles past it render flat (a visible seam).
    shared.uViewportWidth.value = layout.canvasW * ((camZ + bend) / camZ);
    shared.uBend.value = bend;
    invalidate();
  }, [shared, layout.canvasW, layout.canvasH, invalidate]);

  const materials = useMemo(() => {
    if (!textures) return [];
    const x0 = REEL_GL.GAP / 2 / layout.tileW;
    const y0 = FILM.photoTop / FILM.bandH;
    const rect = new Vector4(x0, y0, 1 - x0, 1 - y0);
    return REEL_FRAMES.map(
      (_, i) =>
        new ShaderMaterial({
          vertexShader,
          fragmentShader,
          defines: { SAMPLES: REEL_GL.BLUR_SAMPLES[mobile ? "mobile" : "desktop"] },
          uniforms: {
            ...shared,
            uTile: { value: textures.tiles[i] },
            uPhoto: { value: textures.photos[i] },
            uPhotoRect: { value: rect },
            uCover: { value: new Vector4(...textures.covers[i]) },
            uFocus: { value: 0 },
          },
        }),
    );
  }, [textures, shared, layout.tileW, mobile]);
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);

  useFrame((state, delta) => {
    const c = controller.current;
    const steps = Math.min(delta, 0.05) * 60; // frame-rate independent easing
    if (paused) {
      c.current = c.target;
      c.velocity = 0;
    } else {
      const previous = c.current;
      c.current += (c.target - c.current) * (1 - Math.pow(1 - REEL_GL.LERP, steps));
      const raw = MathUtils.clamp((c.current - previous) / Math.max(steps, 1e-3), -REEL_GL.VELOCITY_CLAMP, REEL_GL.VELOCITY_CLAMP);
      c.velocity += (raw - c.velocity) * (1 - Math.pow(1 - REEL_GL.VELOCITY_LERP, steps));
    }

    shared.uVelocity.value = c.velocity;
    shared.uCurve.value = Math.min(REEL_GL.CURVE_MAX, REEL_GL.CURVE_BASE + Math.abs(c.velocity) * REEL_GL.CURVE_PER_VELOCITY);
    shared.uTime.value = state.clock.elapsedTime;

    const { tileW, total } = layout;
    materials.forEach((material, i) => {
      const x = wrap(i * tileW - c.current + total / 2, total) - total / 2;
      const mesh = meshes.current[i];
      if (mesh) mesh.position.x = x;
      material.uniforms.uFocus.value = 1 - MathUtils.smoothstep(Math.abs(x), 0, tileW * REEL_GL.FOCUS_RANGE);
    });

    progress.set(wrap(c.current, total) / total);
    const active = wrap(Math.round(c.current / tileW), REEL_FRAMES.length);
    if (active !== lastActive.current) {
      lastActive.current = active;
      onActiveChange(active);
    }
  });

  return (
    <group>
      {materials.map((material, i) => (
        <mesh
          key={i}
          ref={(mesh) => {
            meshes.current[i] = mesh;
          }}
          geometry={geometry}
          material={material}
        />
      ))}
    </group>
  );
}
