import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import type { Recipe, Stamp } from "@/lib/types";
import { grainMap, recipePrint, stampPrint } from "./textures";

function cardGeometry() {
  const w = 0.5, h = 0.68, r = 0.047;
  const s = new THREE.Shape();
  s.moveTo(-w+r, -h);
  s.lineTo(w-r,-h); s.quadraticCurveTo(w,-h,w,-h+r);
  s.lineTo(w,h-r); s.quadraticCurveTo(w,h,w-r,h);
  s.lineTo(-w+r,h); s.quadraticCurveTo(-w,h,-w,h-r);
  s.lineTo(-w,-h+r); s.quadraticCurveTo(-w,-h,-w+r,-h);
  const g = new THREE.ExtrudeGeometry(s,{depth:0.011,bevelThickness:0.003,bevelSize:0.003,bevelSegments:2,curveSegments:6});
  const {position, uv} = g.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i,position.getX(i)+0.5,position.getY(i)/1.36+0.5);
  }
  return g;
}
const laminate = cardGeometry();
export function RecipeCard({recipe}: {recipe: Recipe}) {
  return <mesh geometry={laminate}>
    <meshPhysicalMaterial attach="material-0" map={recipePrint(recipe)} roughness={0.43} clearcoat={0.86} clearcoatRoughness={0.19}/>
    <meshPhysicalMaterial attach="material-1" color="#e0d9c7" roughness={0.25} clearcoat={1}/>
  </mesh>;
}

// Subdivide the whole sheet so its print, fibres and perforations bend together.
function stampGeometry(aspect: number) {
  const w = Math.min(1,aspect), h = Math.min(1,1/aspect);
  const nx = Math.max(2,Math.round(w/0.065)), ny = Math.max(2,Math.round(h/0.065));
  const g = new THREE.PlaneGeometry(w,h,nx*6,ny*6);
  const p = g.attributes.position;
  const notch = (t:number) => {
    const x = ((t%6)-3)/2;
    return Math.abs(x)<1 ? 0.016*Math.sqrt(1-x*x) : 0;
  };
  for (let j=0;j<=ny*6;j++) for (let i=0;i<=nx*6;i++) {
    const k = j*(nx*6+1)+i;
    let x = p.getX(k), y = p.getY(k);
    x += notch(j)*(Math.exp(-i)-Math.exp(i-nx*6));
    y += notch(i)*(Math.exp(j-ny*6)-Math.exp(-j));
    const bend = x/w + y/h*0.37;
    p.setXYZ(k,x,y,0.095*bend*bend + 0.035*x*y);
  }
  g.computeVertexNormals();
  return g;
}
export function StampCard({stamp}: {stamp: Stamp}) {
  const asset = stampPrint(stamp);
  const [, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    asset.ready.then(() => { if (active) refresh(v => v+1); });
    return () => { active = false; };
  }, [asset]);
  const aspect = asset.aspect;
  const geometry = useMemo(() => stampGeometry(aspect), [aspect]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry}>
    <meshPhysicalMaterial map={asset.texture} bumpMap={grainMap()} bumpScale={0.0007}
      roughness={0.78} sheen={0.22} sheenColor="#f0e5d3" side={THREE.DoubleSide}/>
  </mesh>;
}
