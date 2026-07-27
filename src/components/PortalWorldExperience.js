"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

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


const COLORS = [
  "#00f0ff", "#ff00cc", "#4466ff",
  "#00ffaa", "#ffffff", "#ff6600",
];

export default function PortalWorldExperience({ progressRef }) {
  const groups = useRef([]);

  // One points cloud per colour — avoids multi-material complexity
  const clouds = useMemo(() => {
    return COLORS.map((hex, ci) => {
      const COUNT = 2500;
      const g = new THREE.BufferGeometry();
      const pos = new Float32Array(COUNT * 3);

      for (let i = 0; i < COUNT; i++) {
        pos[i * 3]     = (Math.random() - 0.5) * 20;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
        pos[i * 3 + 2] = 4 - Math.random() * 52;
      }
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));

      const mat = new THREE.PointsMaterial({
        color: new THREE.Color(hex),
        size: 0.55,
        map: circleTexture,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      return { geometry: g, material: mat };
    });
  }, []);

  useFrame(() => {
    if (!progressRef) return;
    const opacity = smoothstep(0.85, 1.10, progressRef.current);
    clouds.forEach(({ material }, i) => {
      material.opacity = opacity;
      if (groups.current[i]) groups.current[i].visible = opacity > 0.001;
    });
  });

  return (
    <>
      {clouds.map(({ geometry, material }, i) => (
        <points
          key={i}
          ref={(el) => { groups.current[i] = el; }}
          geometry={geometry}
          material={material}
          visible={false}
        />
      ))}
    </>
  );
}
