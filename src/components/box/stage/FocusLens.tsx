import { useFrame } from "@react-three/fiber";
import { useCallback, useMemo, useEffect, useRef } from "react";
import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { FOCUS_DIST } from "../Artefact";
import { useWarmup, type Warmer } from "./RevealClock";

// Use the scene's hardware depth and filtered colour mip levels. The selected
// plane samples the original image; more distant surfaces sample broader levels.
export function FocusLens({ focused }: { focused: boolean }) {
  const strength = useRef(0);
  const lens = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter,
      depthTexture: new THREE.DepthTexture(1, 1),
    });
    const uniforms = {
      image: { value: target.texture }, depthMap: { value: target.depthTexture },
      near: { value: 0.1 }, far: { value: 60 }, focus: { value: FOCUS_DIST }, amount: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({
      uniforms, depthTest: false, depthWrite: false,
      vertexShader: `varying vec2 coord;
        void main(){ coord = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
      fragmentShader: `varying vec2 coord;
        uniform sampler2D image, depthMap;
        uniform float near, far, focus, amount;
        void main(){
          float z = texture2D(depthMap, coord).r;
          float distance = near * far / (far - z * (far - near));
          float blur = smoothstep(0.48, 6.5, distance - focus);
          gl_FragColor = textureLod(image, coord, log2(1. + 13. * blur * amount));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    return { target, uniforms, material, quad: new FullScreenQuad(material) };
  }, []);
  useEffect(() => () => { lens.target.dispose(); lens.material.dispose(); lens.quad.dispose(); }, [lens]);
  // Before the box can open: size the target, compile the scene for render-target output
  // (linear, no tone mapping) and the lens program, so the first focus does not hitch.
  const size = useMemo(() => new THREE.Vector2(), []);
  useWarmup(useCallback<Warmer>((gl, scene, camera) => {
    gl.getSize(size); // same rounding as the per-frame resize below
    const dpr = gl.getPixelRatio();
    lens.target.setSize(Math.max(1, Math.round(size.x * dpr)), Math.max(1, Math.round(size.y * dpr)));
    gl.setRenderTarget(lens.target);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    lens.quad.render(gl);
  }, [lens, size]));
  useFrame(({ gl, scene, camera, size, viewport }, dt) => {
    strength.current = THREE.MathUtils.damp(strength.current, focused ? 1 : 0, 5, dt);
    if (strength.current < 0.002) {
      gl.render(scene, camera);
      return;
    }
    lens.target.setSize(Math.max(1, Math.round(size.width * viewport.dpr)), Math.max(1, Math.round(size.height * viewport.dpr)));
    lens.uniforms.amount.value = strength.current;
    lens.uniforms.focus.value = THREE.MathUtils.lerp(9, FOCUS_DIST, strength.current);
    gl.setRenderTarget(lens.target);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    lens.quad.render(gl);
  }, 1);
  return null;
}
