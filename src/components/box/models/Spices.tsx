import { useLayoutEffect, useRef } from "react";
import { useLocale } from "@/components/i18n/I18nProvider";
import * as THREE from "three";
import type { Spice } from "@/lib/types";
import { turned } from "./geometry";
import { grainMap, randomSource, spiceLabel } from "./textures";

const glass = new THREE.MeshPhysicalMaterial({
  color: "#f4fcf4",
  transmission: 0.98,
  ior: 1.48,
  roughness: 0.085,
  thickness: 0.019,
});
const bottle = turned(
  [
    [0, 0.005],
    [0.127, 0.005],
    [0.144, 0.012],
    [0.151, 0.029],
    [0.154, 0.049],
    [0.154, 0.294],
    [0.151, 0.319],
    [0.141, 0.339],
    [0.108, 0.364],
    [0.104, 0.375],
    [0.104, 0.389],
    [0.115, 0.393],
    [0.117, 0.405],
    [0.113, 0.413],
    [0.092, 0.413],
    [0.09, 0.394],
  ],
  44,
);
const stopper = turned(
  [
    [0, 0.394],
    [0.091, 0.394],
    [0.1, 0.408],
    [0.105, 0.452],
    [0.102, 0.46],
    [0.094, 0.463],
    [0, 0.463],
  ],
  40,
);
const filling = turned(
  [
    [0, 0.028],
    [0.115, 0.028],
    [0.131, 0.042],
    [0.134, 0.066],
    [0.134, 0.229],
    [0.132, 0.238],
    [0.115, 0.248],
    [0.085, 0.257],
    [0.064, 0.261],
    [0.032, 0.265],
    [0, 0.266],
  ],
  40,
);
// Offset the concentric surface rings with continuous noise so the seam stays closed.
const surface = filling.attributes.position;
for (let i = 0; i < surface.count; i++) {
  const x = surface.getX(i), y = surface.getY(i), z = surface.getZ(i);
  if (y < 0.238) continue;
  const ripple = Math.sin(x * 170 + z * 61) * Math.cos(z * 127 - x * 48);
  surface.setY(i, y + 0.0032 * ripple + 0.027 * x);
}
filling.computeVertexNormals();
const grain = new THREE.IcosahedronGeometry(1, 0);
const grainMat = new THREE.MeshStandardMaterial({ roughness: 0.92 });
function pigment(name: string) {
  if (/paprika|chili|chilli|cayenne|sumac|berbere|aleppo/i.test(name)) return "#ac3c1e";
  if (/mustard|turmeric|saffron|ginger|curry/i.test(name)) return "#c4963e";
  if (/oregano|thyme|basil|herb|mint|bay|dill|sage|cardamom|rosemary/i.test(name)) return "#797946";
  if (/salt|sesame|garlic|onion|sugar/i.test(name)) return "#dfcda7";
  return /peppercorn|black pepper/i.test(name) ? "#493a2c" : "#976742";
}
function Grains({ color, elongated }: { color: string; elongated: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const random = randomSource(59),
      obj = new THREE.Object3D(),
      tint = new THREE.Color();
    for (let i = 0; i < mesh.count; i++) {
      const top = i < 180;
      const a = random() * Math.PI * 2;
      const r = top ? 0.127 * Math.sqrt(random()) : 0.13;
      const size = 0.0048 + 0.0035 * random();
      obj.position.set(
        r * Math.cos(a),
        top ? 0.249 + 0.014 * (1 - r / 0.145) : 0.045 + random() * 0.197,
        r * Math.sin(a),
      );
      obj.rotation.set(random() * 3, random() * 3, random() * 3);
      obj.scale.set(size, size * (elongated ? 1.75 : 1), size * 0.9);
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
      mesh.setColorAt(i, tint.set(color).multiplyScalar(0.56 + random() * 0.79));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [color, elongated]);
  return <instancedMesh ref={ref} args={[grain, grainMat, 820]} />;
}
const positions: [number, number, number][] = [
  [-0.191, 0, 0.046],
  [0.19, 0, -0.023],
  [0, 0.065, -0.239],
];
function Jar({ spice, index, single }: { spice: Spice; index: number; single: boolean }) {
  const { locale } = useLocale();
  const color = pigment(spice.name);
  const whole =
    !/ground|powder/i.test(spice.name) &&
    /seed|peppercorn|whole|sesame|cumin|fennel|cardamom|coriander/i.test(spice.name);
  return (
    <group
      position={single ? [0, 0, 0] : positions[index]}
      scale-y={index === 1 ? 0.93 : 1}
      rotation-y={index === 1 ? 0.09 : -0.09}
    >
      <mesh geometry={bottle} material={glass} />
      <mesh geometry={stopper}>
        <meshStandardMaterial
          color="#ac7d55"
          map={grainMap()}
          bumpMap={grainMap()}
          bumpScale={0.0018}
          roughness={0.93}
        />
      </mesh>
      <mesh geometry={filling}>
        <meshStandardMaterial
          color={color}
          map={grainMap()}
          bumpMap={grainMap()}
          bumpScale={0.0018}
          roughness={0.96}
        />
      </mesh>
      {whole && <Grains color={color} elongated={/cumin|fennel|sesame/i.test(spice.name)} />}
      <mesh position-y={0.168}>
        <cylinderGeometry args={[0.156, 0.156, 0.137, 32, 1, true, -1, 2]} />
        <meshStandardMaterial map={spiceLabel(spice, locale)} roughness={0.91} />
      </mesh>
    </group>
  );
}
export function SpiceJars({ spices }: { spices: Spice[] }) {
  return (
    <group position={[0, -0.24, 0]} rotation={[0.15, 0.13, 0]}>
      <mesh position-y={0.24}>
        <boxGeometry args={[0.85, 0.53, 0.56]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {spices.slice(0, 3).map((spice, i) => (
        <Jar key={spice.name + i} spice={spice} index={i} single={spices.length === 1} />
      ))}
    </group>
  );
}
