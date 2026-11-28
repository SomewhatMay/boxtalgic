import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Candle } from "@/lib/types";
import { candleLabel, grainMap } from "./textures";

export function turned(profile: number[][], segments = 56) {
  return new THREE.LatheGeometry(profile.map(([r,y]) => new THREE.Vector2(r,y)),segments);
}
const vessel = turned([[0,0],[.253,0],[.263,.008],[.265,.026],[.279,.034],[.288,.055],[.303,.18],[.314,.49],[.316,.57],[.313,.585],[.304,.589],[.294,.584],[.291,.566],[.28,.15],[.26,.065],[0,.065]]);
const wax = turned([[.293,.525],[.29,.537],[.277,.536],[.24,.533],[.166,.531],[.102,.526],[.08,.518],[.055,.51],[.024,.507],[0,.509]]);
const foot = turned([[.252,.002],[.261,.006],[.267,.028],[.272,.033]],48);
const flameShape = turned([[0,0],[.011,.006],[.022,.024],[.021,.042],[.014,.065],[.008,.084],[.003,.101],[0,.114]],24);
const vertices = flameShape.attributes.position;
for (let i=0;i<vertices.count;i++) vertices.setX(i,vertices.getX(i)+0.023*(vertices.getY(i)/.114)**2);
const flameColors = [];
for (let i=0;i<vertices.count;i++) {
  const t = vertices.getY(i)/.114;
  const color = new THREE.Color(t<.1 ? "#7999c2" : t<.38 ? "#fff8ca" : t<.65 ? "#ffdf7d" : "#ff963c");
  flameColors.push(color.r,color.g,color.b);
}
flameShape.setAttribute("color",new THREE.Float32BufferAttribute(flameColors,3));
const haloShader = {
  vertexShader: `varying vec2 vUv; void main(){vUv=uv; vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.); center.xy+=position.xy*length(modelMatrix[0].xyz); gl_Position=projectionMatrix*center;}`,
  fragmentShader: `varying vec2 vUv; void main(){float d=length((vUv-.5)*2.); float a=pow(max(1.-d,0.),3.); gl_FragColor=vec4(1.,.37,.065,a*.48);}`
};

export function CandleJar({candle}: {candle:Candle}) {
  const flame = useRef<THREE.Group>(null), light = useRef<THREE.PointLight>(null);
  useFrame(({clock}) => {
    const t = clock.elapsedTime, n = Math.sin(t*11.7)*.45 + Math.sin(t*6.2)*.55;
    if (flame.current) {
      flame.current.scale.set(1-.08*n,1+.13*n,1);
      flame.current.rotation.z = .12*n;
    }
    if (light.current) light.current.intensity = .095 + .014*n;
  });
  return <group position={[0,-.33,0]} rotation-x={.18}>
    <mesh geometry={vessel}><meshPhysicalMaterial color="#9d5538" roughness={.36} clearcoat={.64} clearcoatRoughness={.23} bumpMap={grainMap()} bumpScale={.00065}/></mesh>
    <mesh geometry={foot}><meshStandardMaterial color="#be9273" roughness={.91}/></mesh>
    <mesh position-y={.287}><cylinderGeometry args={[.313,.302,.253,48,1,true,-.89,1.78]}/><meshStandardMaterial map={candleLabel(candle)} roughness={.89}/></mesh>
    <mesh geometry={wax}><meshPhysicalMaterial color="#ffedc7" roughness={.32} sheen={.65} sheenColor="#fff2d9" clearcoat={.25} clearcoatRoughness={.18}/></mesh>
    <mesh position-y={.534} rotation-z={.14}><cylinderGeometry args={[.0055,.007,.056,9]}/><meshStandardMaterial color="#352522" roughness={1}/></mesh>
    <group ref={flame} position={[-.003,.551,0]}>
      <mesh geometry={flameShape}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>
      <mesh position-y={.054}><planeGeometry args={[.27,.3]}/><shaderMaterial {...haloShader} transparent depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
    </group>
    <pointLight ref={light} position={[0,.63,.008]} color="#ffb057" intensity={.095} distance={1.3}/>
  </group>;
}
