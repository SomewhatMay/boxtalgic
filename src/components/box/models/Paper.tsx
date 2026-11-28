import { useEffect, useMemo, useState } from "react";
import { useLocale } from "@/components/i18n/I18nProvider";
import * as THREE from "three";
import type { Recipe, Stamp } from "@/lib/types";
import { grainMap, recipePrint, stampPrint } from "./textures";

function cardGeometry() {
  const w = 0.5,
    h = 0.68,
    r = 0.047;
  const s = new THREE.Shape();
  s.moveTo(-w + r, -h);
  s.lineTo(w - r, -h);
  s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r);
  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r);
  s.quadraticCurveTo(-w, -h, -w + r, -h);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.011,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 6,
  });
  const { position, uv } = g.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) + 0.5, position.getY(i) / 1.36 + 0.5);
  }
  return g;
}
const laminate = cardGeometry();
export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { locale } = useLocale();
  return (
    <mesh geometry={laminate}>
      <meshPhysicalMaterial
        attach="material-0"
        map={recipePrint(recipe, locale)}
        roughness={0.43}
        clearcoat={0.86}
        clearcoatRoughness={0.19}
      />
      <meshPhysicalMaterial attach="material-1" color="#e0d9c7" roughness={0.25} clearcoat={1} />
    </mesh>
  );
}

// Dense sampling along the torn edge, with only a few supporting rings across the sheet.
function stampGeometry(aspect: number) {
  const w = Math.min(1, aspect),
    h = Math.min(1, 1 / aspect);
  const outline: [number, number, number, number][] = [];
  const corners = [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ];
  for (let edge = 0; edge < 4; edge++) {
    const [ax, ay] = corners[edge],
      [bx, by] = corners[(edge + 1) % 4];
    const dx = bx - ax,
      dy = by - ay,
      length = Math.hypot(dx, dy);
    const teeth = Math.max(2, Math.round(length / 0.065));
    for (let i = 0; i < teeth * 6; i++) {
      const t = i / (teeth * 6),
        u = ((i % 6) - 3) / 2;
      const notch = Math.abs(u) < 1 ? 0.016 * Math.sqrt(1 - u * u) : 0;
      outline.push([ax + t * dx, ay + t * dy, (-dy / length) * notch, (dx / length) * notch]);
    }
  }
  const positions: number[] = [],
    uvs: number[] = [],
    indices: number[] = [];
  function vertex(x: number, y: number) {
    const bend = x / w + (y / h) * 0.37;
    positions.push(x, y, 0.095 * bend * bend + 0.035 * x * y);
    uvs.push(x / w + 0.5, y / h + 0.5);
  }
  vertex(0, 0);
  const count = outline.length;
  for (const [ring, scale] of [0.24, 0.48, 0.72, 0.91, 1].entries()) {
    for (let i = 0; i < count; i++) {
      const [x, y, nx, ny] = outline[i];
      vertex(x * scale + (scale === 1 ? nx : 0), y * scale + (scale === 1 ? ny : 0));
      const a = 1 + ring * count + i,
        b = 1 + ring * count + ((i + 1) % count);
      if (!ring) indices.push(0, a, b);
      else indices.push(a - count, a, b, b, b - count, a - count);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
export function StampCard({ stamp }: { stamp: Stamp }) {
  const { locale } = useLocale();
  const asset = stampPrint(stamp, locale);
  const [, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    asset.ready.then(() => {
      if (active) refresh((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, [asset]);
  const aspect = asset.aspect;
  const geometry = useMemo(() => stampGeometry(aspect), [aspect]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry}>
      <meshPhysicalMaterial
        map={asset.texture}
        bumpMap={grainMap()}
        bumpScale={0.0007}
        roughness={0.78}
        sheen={0.22}
        sheenColor="#f0e5d3"
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
