import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export function Tabletop({ focused }: { focused: boolean }) {
  const material = useRef<THREE.MeshBasicMaterial>(null);
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#e5ded1";
    ctx.fillRect(0, 0, 1024, 1024);
    const light = ctx.createLinearGradient(0, 0, 920, 660);
    light.addColorStop(0, "#cfc3af");
    light.addColorStop(0.46, "#e6ded1");
    light.addColorStop(0.58, "#f6efe2");
    light.addColorStop(1, "#dbd3c6");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 1024, 1024);
    // Woven warp and weft, filtered by the texture mipmaps in the distance.
    for (let i = 0; i < 1024; i += 2) {
      ctx.fillStyle = i % 6 ? "rgba(255,255,248,.045)" : "rgba(100,80,60,.033)";
      ctx.fillRect(0, i, 1024, 1);
      ctx.fillRect(i, 0, 1, 1024);
    }
    function shadow(x: number, y: number, w: number, h: number, opacity: number) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(w, h);
      const g = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
      g.addColorStop(0, `rgba(72,52,35,${opacity})`);
      g.addColorStop(1, "rgba(72,52,35,0)");
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    shadow(535, 501, 112, 46, 0.27);
    shadow(513, 514, 78, 49, 0.45);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 2;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  useFrame((_, dt) => {
    if (material.current) material.current.opacity = THREE.MathUtils.damp(material.current.opacity, focused ? 0 : 1, 5, dt);
  });
  return <mesh rotation-x={-Math.PI / 2} position-y={-0.012}>
    <planeGeometry args={[24, 24]} />
    <meshBasicMaterial ref={material} map={texture} transparent depthWrite={false} />
  </mesh>;
}
