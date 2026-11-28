import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import type { Spice } from "@/lib/types";
import { turned } from "./Candle";
import { grainMap, randomSource, spiceLabel } from "./textures";

const glass = new THREE.MeshPhysicalMaterial({color:"#f4fcf4",transmission:.98,ior:1.48,roughness:.085,thickness:.019});
const bottle = turned([[0,.005],[.127,.005],[.144,.012],[.151,.029],[.154,.049],[.154,.294],[.151,.319],[.141,.339],[.108,.364],[.104,.375],[.104,.389],[.115,.393],[.117,.405],[.113,.413],[.092,.413],[.09,.394]],44);
const stopper = turned([[0,.394],[.091,.394],[.1,.408],[.105,.452],[.102,.46],[.094,.463],[0,.463]],40);
const filling = turned([[0,.028],[.126,.028],[.144,.042],[.145,.241],[.141,.245],[.11,.248],[.072,.255],[.032,.26],[0,.258]],40);
const grain = new THREE.IcosahedronGeometry(1,0);
const grainMat = new THREE.MeshStandardMaterial({roughness:.92});
function pigment(name:string) {
  if (/paprika|chili|chilli|cayenne|sumac|berbere|aleppo/i.test(name)) return "#ac3c1e";
  if (/mustard|turmeric|saffron|ginger|curry/i.test(name)) return "#c4963e";
  if (/oregano|thyme|basil|herb|mint|bay|dill|sage|cardamom|rosemary/i.test(name)) return "#797946";
  if (/salt|sesame|garlic|onion|sugar/i.test(name)) return "#dfcda7";
  return /peppercorn|black pepper/i.test(name) ? "#493a2c" : "#976742";
}
function Grains({color, elongated}: {color:string; elongated:boolean}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const random = randomSource(59), obj = new THREE.Object3D(), tint = new THREE.Color();
    for (let i=0;i<mesh.count;i++) {
      const top = i<180;
      const a = random()*Math.PI*2;
      const r = top ? .141*Math.sqrt(random()) : .144;
      const size = .0048+.0035*random();
      obj.position.set(r*Math.cos(a),top ? .249+.014*(1-r/.145) : .045+random()*.197,r*Math.sin(a));
      obj.rotation.set(random()*3,random()*3,random()*3);
      obj.scale.set(size,size*(elongated ? 1.75 : 1),size*.9);
      obj.updateMatrix();
      mesh.setMatrixAt(i,obj.matrix);
      mesh.setColorAt(i,tint.set(color).multiplyScalar(.56+random()*.79));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [color,elongated]);
  return <instancedMesh ref={ref} args={[grain,grainMat,820]}/>;
}
const positions: [number,number,number][] = [[-.191,0,.046],[.19,0,-.023],[0,.065,-.239]];
function Jar({spice,index,single}: {spice:Spice;index:number;single:boolean}) {
  const color = pigment(spice.name);
  const whole = !/ground|powder/i.test(spice.name) && /seed|peppercorn|whole|sesame|cumin|fennel|cardamom|coriander/i.test(spice.name);
  return <group position={single ? [0,0,0] : positions[index]} scale-y={index===1 ? .93 : 1} rotation-y={index===1 ? .09 : -.09}>
    <mesh geometry={bottle} material={glass}/>
    <mesh geometry={stopper}><meshStandardMaterial color="#ac7d55" map={grainMap()} bumpMap={grainMap()} bumpScale={.0018} roughness={.93}/></mesh>
    <mesh geometry={filling}><meshStandardMaterial color={color} map={grainMap()} bumpMap={grainMap()} bumpScale={.0018} roughness={.96}/></mesh>
    {whole && <Grains color={color} elongated={/cumin|fennel|sesame/i.test(spice.name)}/>}
    <mesh position-y={.168}><cylinderGeometry args={[.156,.156,.137,32,1,true,-1,2]}/><meshStandardMaterial map={spiceLabel(spice)} roughness={.91}/></mesh>
  </group>;
}
export function SpiceJars({spices}: {spices:Spice[]}) {
  return <group position={[0,-.24,0]} rotation-x={.095}>
    <mesh position-y={.24}><boxGeometry args={[.85,.53,.56]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
    {spices.slice(0,3).map((spice,i) => <Jar key={spice.name+i} spice={spice} index={i} single={spices.length===1}/>)}
  </group>;
}
