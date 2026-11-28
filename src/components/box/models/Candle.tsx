import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useLocale } from "@/components/i18n/I18nProvider";
import * as THREE from "three";
import type { Candle } from "@/lib/types";
import { candleLabel, grainMap } from "./textures";

import { turned } from "./geometry";

const vessel = turned([
  [0, 0],
  [0.253, 0],
  [0.263, 0.008],
  [0.265, 0.026],
  [0.279, 0.034],
  [0.288, 0.055],
  [0.303, 0.18],
  [0.314, 0.49],
  [0.316, 0.57],
  [0.313, 0.585],
  [0.304, 0.589],
  [0.294, 0.584],
  [0.291, 0.566],
  [0.28, 0.15],
  [0.26, 0.065],
  [0, 0.065],
]);
const wax = turned([
  [0.293, 0.525],
  [0.29, 0.537],
  [0.277, 0.536],
  [0.24, 0.533],
  [0.166, 0.531],
  [0.102, 0.526],
  [0.08, 0.518],
  [0.055, 0.51],
  [0.024, 0.507],
  [0, 0.509],
]);
const foot = turned(
  [
    [0.252, 0.002],
    [0.261, 0.006],
    [0.267, 0.028],
    [0.272, 0.033],
  ],
  48,
);
const flameShape = turned(
  [
    [0, 0],
    [0.011, 0.006],
    [0.022, 0.024],
    [0.021, 0.042],
    [0.014, 0.065],
    [0.008, 0.084],
    [0.003, 0.101],
    [0, 0.114],
  ],
  24,
);
const vertices = flameShape.attributes.position;
for (let i = 0; i < vertices.count; i++)
  vertices.setX(i, vertices.getX(i) + 0.023 * (vertices.getY(i) / 0.114) ** 2);
const flameColors = [];
for (let i = 0; i < vertices.count; i++) {
  const t = vertices.getY(i) / 0.114;
  const color = new THREE.Color(
    t < 0.1 ? "#7999c2" : t < 0.38 ? "#fff8ca" : t < 0.65 ? "#ffdf7d" : "#ff963c",
  );
  flameColors.push(color.r, color.g, color.b);
}
flameShape.setAttribute("color", new THREE.Float32BufferAttribute(flameColors, 3));
const haloShader = {
  vertexShader: `varying vec2 vUv; void main(){vUv=uv; vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.); center.xy+=position.xy*length(modelMatrix[0].xyz); gl_Position=projectionMatrix*center;}`,
  fragmentShader: `varying vec2 vUv; void main(){float d=length((vUv-.5)*2.); float a=pow(max(1.-d,0.),3.); gl_FragColor=vec4(1.,.37,.065,a*.48);}`,
};

export function CandleJar({ candle }: { candle: Candle }) {
  const { locale } = useLocale();
  const flame = useRef<THREE.Group>(null),
    light = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime,
      n = Math.sin(t * 11.7) * 0.45 + Math.sin(t * 6.2) * 0.55;
    if (flame.current) {
      flame.current.scale.set(1 - 0.08 * n, 1 + 0.13 * n, 1);
      flame.current.rotation.z = 0.12 * n;
    }
    if (light.current) light.current.intensity = 0.095 + 0.014 * n;
  });
  return (
    <group position={[0, -0.33, 0]} rotation={[0.39, 0.18, 0]}>
      <mesh geometry={vessel}>
        <meshPhysicalMaterial
          color="#965536"
          roughness={0.36}
          clearcoat={0.64}
          clearcoatRoughness={0.23}
          bumpMap={grainMap()}
          bumpScale={0.00065}
        />
      </mesh>
      <mesh geometry={foot}>
        <meshStandardMaterial color="#be9273" roughness={0.91} />
      </mesh>
      <mesh position-y={0.287}>
        <cylinderGeometry args={[0.315, 0.306, 0.253, 48, 1, true, -0.89, 1.78]} />
        <meshStandardMaterial map={candleLabel(candle, locale)} roughness={0.89} />
      </mesh>
      <mesh geometry={wax} position-y={0.023}>
        <meshPhysicalMaterial
          color="#ffedc7"
          roughness={0.32}
          sheen={0.65}
          sheenColor="#fff2d9"
          clearcoat={0.25}
          clearcoatRoughness={0.18}
        />
      </mesh>
      <mesh position-y={0.557} rotation-z={0.14}>
        <cylinderGeometry args={[0.0055, 0.007, 0.056, 9]} />
        <meshStandardMaterial color="#352522" roughness={1} />
      </mesh>
      <group ref={flame} position={[-0.003, 0.574, 0]}>
        <mesh geometry={flameShape}>
          <meshBasicMaterial vertexColors toneMapped={false} />
        </mesh>
        <mesh position-y={0.054}>
          <planeGeometry args={[0.27, 0.3]} />
          <shaderMaterial {...haloShader} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      <pointLight ref={light} position={[0, 0.63, 0.008]} color="#ffb057" intensity={0.095} distance={1.3} />
    </group>
  );
}
