import * as THREE from "three";

export function turned(profile: number[][], segments = 56) {
  return new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
  );
}
