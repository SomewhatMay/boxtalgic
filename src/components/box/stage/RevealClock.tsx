import { useFrame, useThree } from "@react-three/fiber";
import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import type { Box } from "@/lib/types";
import { prepareBoxAssets } from "./assets";

const Time = createContext({ current: 0 });
export const useRevealTime = () => useContext(Time);

export function RevealClock({ box, duration, onDone, children }: {
  box: Box; duration: number; onDone: () => void; children: ReactNode;
}) {
  const elapsed = useRef(0);
  const running = useRef(false);
  const done = useRef(false);
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    let fence: WebGLSync | null = null;
    const context = gl.getContext() as WebGL2RenderingContext;
    function start() {
      if (fence && context.clientWaitSync(fence, 0, 0) === context.TIMEOUT_EXPIRED) {
        frame = requestAnimationFrame(start);
        return;
      }
      performance.mark("box-reveal-start");
      running.current = true;
    }
    async function warm() {
      const hidden: THREE.Object3D[] = [];
      scene.traverse(object => {
        if (!object.visible) hidden.push(object);
        if (object instanceof THREE.Mesh) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          for (const material of materials) {
            for (const value of Object.values(material)) {
              if (value instanceof THREE.Texture && !value.isRenderTargetTexture) gl.initTexture(value);
            }
          }
        }
      });
      await gl.compileAsync(scene, camera);
      if (cancelled) return;
      // Exercise the actual display and transmission programs. Restore the closed
      // composition in the same JS task, before the browser presents the buffer.
      hidden.forEach(object => { object.visible = true; });
      try { gl.render(scene, camera); }
      finally { hidden.forEach(object => { object.visible = false; }); }
      gl.render(scene, camera);
      fence = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
      context.flush();
    }
    prepareBoxAssets(box).then(() => {
      if (cancelled) return;
      frame = requestAnimationFrame(() => {
        warm().catch(error => console.warn("Box warm-up", error)).finally(() => {
          if (!cancelled) frame = requestAnimationFrame(start);
        });
      });
    });
    return () => {
      cancelled = true;
      running.current = false;
      cancelAnimationFrame(frame);
      if (fence) context.deleteSync(fence);
    };
  }, [box, camera, gl, scene]);

  useFrame((_, dt) => {
    if (!running.current) return;
    elapsed.current += Math.min(dt, 0.08);
    if (!done.current && elapsed.current >= duration) {
      done.current = true;
      onDone();
    }
  }, -2);
  return <Time.Provider value={elapsed}>{children}</Time.Provider>;
}
