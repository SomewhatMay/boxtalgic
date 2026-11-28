import { useFrame, useThree } from "@react-three/fiber";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import type { Box } from "@/lib/types";
import { prepareBoxAssets } from "./assets";

const Time = createContext({ current: 0 });
export const useRevealTime = () => useContext(Time);

/** Extra warm-up passes (e.g. the focus lens render target), run while the opened state is staged. */
export type Warmer = (gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) => void;
const Warmers = createContext<Set<Warmer>>(new Set());
export function useWarmup(warm: Warmer) {
  const warmers = useContext(Warmers);
  useEffect(() => {
    warmers.add(warm);
    return () => { warmers.delete(warm); };
  }, [warm, warmers]);
}

function uploadTextures(gl: THREE.WebGLRenderer, scene: THREE.Scene) {
  scene.traverse(object => {
    const material = (object as THREE.Mesh).material;
    if (!material) return;
    for (const m of Array.isArray(material) ? material : [material]) {
      for (const value of Object.values(m)) {
        // initTexture re-uploads anything whose version moved (late font repaints, stamp scans).
        if (value instanceof THREE.Texture && !value.isRenderTargetTexture) gl.initTexture(value);
      }
    }
  });
}

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

/**
 * Owns the reveal timeline and the warm-up that runs before the box may open:
 * assets (fonts, stamp scans, canvas prints), texture uploads, shader programs for
 * the dark and the lit/opened states, the focus lens pass, then a GPU fence.
 * Progress (0..1) is reported per real step for the loading screen.
 */
export function RevealClock({ box, duration, onDone, opened, onReady, onProgress, children }: {
  opened: boolean; onReady: () => void; onProgress?: (p: number) => void; box: Box; duration: number; onDone: () => void; children: ReactNode;
}) {
  const elapsed = useRef(0);
  const initialBox = useRef(box);
  const done = useRef(false);
  const [warmers] = useState(() => new Set<Warmer>());
  const progressRef = useRef(onProgress);
  useEffect(() => { progressRef.current = onProgress; }, [onProgress]);
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    let fence: WebGLSync | null = null;
    let hold = 0;
    const context = gl.getContext() as WebGL2RenderingContext;
    let shown = 0;
    const report = (p: number) => {
      shown = Math.max(shown, p);
      if (!cancelled) progressRef.current?.(shown);
    };
    function waitFence() {
      if (cancelled) return;
      if (fence && context.clientWaitSync(fence, 0, 0) === context.TIMEOUT_EXPIRED) {
        frame = requestAnimationFrame(waitFence);
        return;
      }
      report(1);
      // Let the indicator land on 100% before the crossfade to the box.
      frame = requestAnimationFrame(() => { hold = window.setTimeout(() => { if (!cancelled) onReady(); }, 200); });
    }
    async function warm() {
      // Let the Environment cube render and any React commits from the asset step land.
      await nextFrame();
      await nextFrame();
      if (cancelled) return;
      uploadTextures(gl, scene);
      report(0.62);
      await gl.compileAsync(scene, camera);
      if (cancelled) return;
      report(0.8);
      await nextFrame();
      if (cancelled) return;
      // Stage the opened state: every artefact visible. Light count is constant across the
      // sequence (lights fade by intensity, never by visibility), so these programs are the
      // ones the reveal uses. Restore the closed composition in the same JS task, before
      // the browser presents the buffer.
      const hidden: THREE.Object3D[] = [];
      scene.traverse(object => { if (!object.visible) hidden.push(object); });
      hidden.forEach(object => { object.visible = true; });
      try {
        gl.render(scene, camera); // display + transmission programs
        warmers.forEach(w => w(gl, scene, camera)); // render-target (linear, no tone map) variants
      } finally {
        hidden.forEach(object => { object.visible = false; });
        gl.setRenderTarget(null);
      }
      gl.render(scene, camera);
      uploadTextures(gl, scene);
      report(0.92);
      fence = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
      context.flush();
    }
    report(0.04);
    prepareBoxAssets(initialBox.current, p => report(0.04 + p * 0.5)).then(() => {
      if (cancelled) return;
      warm().catch(error => console.warn("Box warm-up", error)).finally(() => {
        if (!cancelled) frame = requestAnimationFrame(waitFence);
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      clearTimeout(hold);
      if (fence) context.deleteSync(fence);
    };
  }, [onReady, camera, gl, scene, warmers]);

  useFrame((_, dt) => {
    if (!opened) return;
    elapsed.current += Math.min(dt, 0.08);
    if (!done.current && elapsed.current >= duration) {
      done.current = true;
      onDone();
    }
  }, -2);
  return <Warmers.Provider value={warmers}><Time.Provider value={elapsed}>{children}</Time.Provider></Warmers.Provider>;
}
