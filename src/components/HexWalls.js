"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// After 7 scrolls: targetRef ≈ 7 × 120 × 0.0012 = 1.008
// Use smoothstep(0.85, 1.10, p) so particles fully appear right at 7 scrolls
function smoothstep(min, max, v) {
  const x = Math.max(0, Math.min(1, (v - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

// Generate a soft circular glowing texture map
const circleTexture = (() => {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
  gradient.addColorStop(0.2, "rgba(255, 255, 255, 0.8)");
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  
  return new THREE.CanvasTexture(canvas);
})();


function SideCloud({ sign, color, progressRef }) {
  const ptsRef = useRef();
  const matRef = useRef();

  const geometry = useMemo(() => {
    const COUNT = 10000;
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(COUNT * 3);

    for (let i = 0; i < COUNT; i++) {
      // X: 2.5 → 8 units out on this side only
      pos[i * 3]     = sign * (2.5 + Math.random() * 5.5);
      // Y: tall column covering camera height range
      pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      // Z: covers full camera flight path  (camera goes from Z=8 → Z=-32)
      pos[i * 3 + 2] = 4 - Math.random() * 52;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [sign]);

  useFrame(() => {
    if (!progressRef || !matRef.current) return;
    const opacity = smoothstep(0.85, 1.10, progressRef.current);
    matRef.current.opacity  = opacity;
    matRef.current.visible  = opacity > 0.001;
    if (ptsRef.current) ptsRef.current.visible = opacity > 0.001;
  });

  return (
    <points ref={ptsRef} geometry={geometry} visible={false}>
      <pointsMaterial
        ref={matRef}
        color={color}
        size={0.65}
        map={circleTexture}
        sizeAttenuation
        transparent
        opacity={0}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

export default function HexWalls({ progressRef }) {
  return (
    <>
      <SideCloud sign={-1} color="#00eeff" progressRef={progressRef} />
      <SideCloud sign={1}  color="#cc44ff" progressRef={progressRef} />
    </>
  );
}
