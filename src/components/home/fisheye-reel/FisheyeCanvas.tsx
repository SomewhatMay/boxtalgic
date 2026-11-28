"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import {
  CylinderGeometry,
  type Group,
  MathUtils,
  PerspectiveCamera,
  ShaderMaterial,
  type Texture,
  Vector4,
} from "three";
import { SITE_NAME } from "@/components/site/nav";
import type { ReelFrame } from "@/lib/reel";
import { REEL_GL, type ReelLayout, wrap } from "./config";
import { photoFragment, ribbonFragment, vertexShader } from "./shaders";
import { coverFit, loadPhoto, makeFilmTexture, makePlaceholderPhoto } from "./textures";

export type ReelController = {
  target: number; // px along the film
  current: number;
  velocity: number; // px per frame, smoothed
  invalidate: () => void; // request a frame (paused / demand mode)
};

type Props = {
  layout: ReelLayout;
  frames: readonly ReelFrame[]; // the real frames, one per caption
  controller: RefObject<ReelController>;
  running: boolean; // in view
  flat: boolean; // paused / reduced motion: static flat row, moves only on PREVIOUS / NEXT
  onActiveChange: (index: number) => void;
};

/** Decorative WebGL layer; all content is mirrored in HTML by FisheyeReel. */
export default function FisheyeCanvas(props: Props) {
  // Draw on demand only: a frame is rendered when the film moves (scroll / drag invalidates), and
  // useFrame keeps requesting frames until the easing settles. An idle reel costs nothing.
  const frameloop = !props.running ? "never" : "demand";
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
      <Loop {...props} />
    </Canvas>
  );
}

type Textures = { film: Texture; photos: Texture[]; covers: Array<[number, number, number, number]> };

// Photos come from the shared cache (textures.ts) and only reload when the frame list changes;
// the film band is redrawn on resize (cheap, no network).
function useReelTextures(layout: ReelLayout, frames: readonly ReelFrame[], dpr: number, maxSize: number): Textures | null {
  const [photos, setPhotos] = useState<{ photos: Texture[]; covers: Textures["covers"] } | null>(null);
  useEffect(() => {
    let cancelled = false;
    let placeholder: Texture | null = null;
    Promise.all(frames.map(loadPhoto)) // logs an error per failed photo
      .then((loaded) => {
        if (cancelled) return;
        placeholder = loaded.some((t) => !t) ? makePlaceholderPhoto() : null;
        const list = loaded.map((t) => t ?? (placeholder as Texture));
        setPhotos({ photos: list, covers: list.map(coverFit) });
      })
      .catch((error: unknown) => console.error("[reel] photo setup failed", error));
    return () => {
      cancelled = true;
      placeholder?.dispose();
    };
  }, [frames]);

  const [film, setFilm] = useState<Texture | null>(null);
  useEffect(() => {
    let cancelled = false;
    let built: Texture | null = null;
    document.fonts.ready // edge print uses the site's mono font
      .then(() => {
        if (cancelled) return;
        built = makeFilmTexture(layout, SITE_NAME, dpr, maxSize);
        setFilm(built);
      })
      .catch((error: unknown) => console.error("[reel] film texture failed", error));
    return () => {
      cancelled = true;
      built?.dispose();
    };
  }, [layout, dpr, maxSize]);

  return useMemo(() => (film && photos ? { film, ...photos } : null), [film, photos]);
}

function Loop({ layout, frames, controller, flat, onActiveChange }: Props) {
  const { camera, invalidate, viewport, gl, scene } = useThree();
  const textures = useReelTextures(
    layout,
    frames,
    Math.min(viewport.dpr, REEL_GL.DPR_MAX),
    Math.min(gl.capabilities.maxTextureSize, 8192),
  );
  const loop = useRef<Group>(null);
  const lastRaw = useRef(0);
  const lastActive = useRef(0);
  const { radius, span, photoW, photoH, bandH, circumference, totalFrames, camZ } = layout;

  // Camera on the loop's front: 1 world unit = 1 CSS px there.
  useEffect(() => {
    const cam = camera as PerspectiveCamera;
    cam.fov = REEL_GL.FOV;
    cam.position.set(0, 0, camZ);
    cam.near = Math.max(1, camZ * 0.05);
    cam.far = camZ + radius * 2 + bandH;
    cam.updateProjectionMatrix();
    controller.current.invalidate = invalidate;
    invalidate();
  }, [camera, camZ, radius, bandH, controller, invalidate]);

  // Closed band (0..2π, last segment joins the first) + one curved patch per frame.
  const ribbonGeometry = useMemo(
    () => new CylinderGeometry(radius, radius, bandH, Math.ceil(circumference / REEL_GL.RIBBON_PX_PER_SEGMENT), 4, true),
    [radius, bandH, circumference],
  );
  const photoGeometries = useMemo(() => {
    const r = radius + 1; // just outside the band
    const length = photoW / r;
    const [segX, segY] = REEL_GL.PHOTO_SEGMENTS;
    return Array.from(
      { length: totalFrames },
      (_, i) => new CylinderGeometry(r, r, photoH, segX, segY, true, (i * 2 * Math.PI) / totalFrames - length / 2, length),
    );
  }, [radius, photoW, photoH, totalFrames]);
  useEffect(() => () => ribbonGeometry.dispose(), [ribbonGeometry]);
  useEffect(() => () => photoGeometries.forEach((g) => g.dispose()), [photoGeometries]);

  const shared = useMemo(
    () => ({
      uRadius: { value: 1 },
      uRotation: { value: 0 },
      uFlat: { value: 0 },
      uTime: { value: 0 },
      uGrain: { value: REEL_GL.GRAIN },
      uSpeed: { value: 0 },
      uLift: { value: REEL_GL.SPEED_LIFT },
      uVelocity: { value: 0 },
    }),
    [],
  );
  useEffect(() => {
    shared.uRadius.value = radius;
    shared.uFlat.value = flat ? 1 : 0;
    invalidate();
  }, [shared, radius, flat, invalidate]);

  const ribbonMaterial = useMemo(() => {
    if (!textures) return null;
    return new ShaderMaterial({
      vertexShader,
      fragmentShader: ribbonFragment,
      uniforms: {
        ...shared,
        uFilm: { value: textures.film },
        uRepeats: { value: layout.copies },
        uOffset: { value: 0.5 / layout.frames },
      },
    });
  }, [textures, shared, layout.copies, layout.frames]);

  // One material per real frame, shared by its copies round the loop.
  const photoMaterials = useMemo(() => {
    if (!textures) return [];
    return textures.photos.map(
      (photo, i) =>
        new ShaderMaterial({
          vertexShader,
          fragmentShader: photoFragment,
          defines: { SAMPLES: REEL_GL.BLUR_SAMPLES },
          uniforms: {
            ...shared,
            uPhoto: { value: photo },
            uCover: { value: new Vector4(...textures.covers[i]) },
            uBlur: { value: REEL_GL.BLUR },
            uBlurMax: { value: REEL_GL.BLUR_MAX },
            uSepia: { value: REEL_GL.SEPIA },
            uFocusPx: { value: span * REEL_GL.FOCUS_RANGE },
          },
        }),
    );
  }, [textures, shared, span]);
  useEffect(() => () => ribbonMaterial?.dispose(), [ribbonMaterial]);
  useEffect(() => () => photoMaterials.forEach((m) => m.dispose()), [photoMaterials]);

  // Warm-up: upload every photo to the GPU and compile the shaders now, while the reel is still
  // off-screen (or before the first paint), instead of on the first visible frame, which caused the
  // stutter when scrolling into it. Then draw one frame so it's ready the moment it appears.
  useEffect(() => {
    if (!textures || !ribbonMaterial) return;
    const id = requestAnimationFrame(() => {
      try {
        for (const t of new Set([textures.film, ...textures.photos])) gl.initTexture(t);
        gl.compile(scene, camera);
        gl.render(scene, camera);
      } catch (error) {
        console.error("[reel] warm-up failed", error);
      }
      invalidate();
    });
    return () => cancelAnimationFrame(id);
  }, [textures, ribbonMaterial, photoMaterials, gl, scene, camera, invalidate]);

  useFrame((state, delta) => {
    const c = controller.current;
    const steps = Math.min(delta, 0.05) * 60; // frame-rate independent easing
    if (flat) {
      c.current = c.target;
      c.velocity = 0;
    } else {
      const previous = c.current;
      c.current += (c.target - c.current) * (1 - Math.pow(1 - REEL_GL.LERP, steps));
      const raw = MathUtils.clamp((c.current - previous) / Math.max(steps, 1e-3), -REEL_GL.VELOCITY_CLAMP, REEL_GL.VELOCITY_CLAMP);
      c.velocity += (raw - c.velocity) * (1 - Math.pow(1 - REEL_GL.VELOCITY_LERP, steps));
      // Still easing (drag / swipe / snap): ask for the next frame; otherwise settle and stop drawing.
      if (Math.abs(c.target - c.current) > 0.05 || Math.abs(c.velocity) > 0.01) invalidate();
      else {
        c.current = c.target;
        c.velocity = 0;
      }
    }

    // The whole loop turns as one; frame i sits at angle i·2π/totalFrames.
    const rotation = -wrap(c.current, circumference) / radius;
    if (loop.current) loop.current.rotation.y = rotation;
    shared.uRotation.value = rotation;
    shared.uVelocity.value = c.velocity;
    shared.uSpeed.value = Math.min(1, Math.abs(c.velocity) / REEL_GL.VELOCITY_CLAMP);
    shared.uTime.value = state.clock.elapsedTime;

    // Active frame (real frames only), with hysteresis: switch once the next frame is SWITCH_AT of the way in.
    const position = c.current / span;
    const nearest = Math.round(position);
    if (nearest !== lastRaw.current && Math.abs(position - nearest) <= 1 - REEL_GL.SWITCH_AT) {
      lastRaw.current = nearest;
      const active = wrap(nearest, layout.frames);
      if (active !== lastActive.current) {
        lastActive.current = active;
        onActiveChange(active);
      }
    }
  });

  if (!ribbonMaterial) return null;
  return (
    <group rotation-x={MathUtils.degToRad(REEL_GL.TILT_DEG)}>
      <group ref={loop} position-z={-radius}>
        <mesh geometry={ribbonGeometry} material={ribbonMaterial} frustumCulled={false} renderOrder={0} />
        {photoGeometries.map((geometry, i) => (
          <mesh
            key={i}
            geometry={geometry}
            material={photoMaterials[i % layout.frames]}
            frustumCulled={false}
            renderOrder={1}
          />
        ))}
      </group>
    </group>
  );
}
