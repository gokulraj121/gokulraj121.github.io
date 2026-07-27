"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const particleVertexShader = `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  
  varying vec3 vColor;
  uniform float uTime;

  void main() {
    vColor = aColor;
    vec3 pos = position;
    
    // Wind sway calculation - stronger at higher Y
    float sway = sin(uTime * 1.5 + pos.y * 0.5 + aPhase) * 0.15 * (pos.y + 2.0) * 0.1;
    pos.x += sway;
    pos.z += cos(uTime * 1.2 + aPhase) * 0.08;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    
    // Size attenuation based on distance
    gl_PointSize = aSize * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const particleFragmentShader = `
  varying vec3 vColor;

  void main() {
    // Soft circular particle shape
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    
    // Soft glowing radial falloff
    float alpha = smoothstep(0.5, 0.0, dist);
    gl_FragColor = vec4(vColor, alpha * 0.85);
  }
`;

export default function ParticleForest() {
  const pointsRef = useRef();

  // Generate 12,000 particle points forming a forest of 12 pine trees
  const { positions, colors, sizes, phases } = useMemo(() => {
    const treeCount = 14;
    const particlesPerTree = 800;
    const totalParticles = treeCount * particlesPerTree + 1500; // trees + floating ambient fireflies

    const pos = new Float32Array(totalParticles * 3);
    const col = new Float32Array(totalParticles * 3);
    const sz = new Float32Array(totalParticles);
    const ph = new Float32Array(totalParticles);

    let idx = 0;

    // Palette: Emerald, Mint, Cyan, Gold
    const colorPalette = [
      new THREE.Color("#059669"), // Emerald
      new THREE.Color("#10b981"), // Mint
      new THREE.Color("#06b6d4"), // Cyan
      new THREE.Color("#3b82f6"), // Blue glow
      new THREE.Color("#f59e0b")  // Warm spark
    ];

    for (let t = 0; t < treeCount; t++) {
      // Position trees along scroll path (X) and in depth (Z)
      const treeX = (t - 2) * 5.5 + (Math.random() - 0.5) * 2.0;
      const treeZ = (Math.random() - 0.5) * 8.0 - 2.0;
      const treeHeight = 5.0 + Math.random() * 3.5;
      const baseRadius = 1.8 + Math.random() * 0.8;

      for (let p = 0; p < particlesPerTree; p++) {
        // Height from bottom to top of tree
        const hNorm = Math.random(); // 0 to 1
        const y = hNorm * treeHeight - 2.5;

        // Conical radius (wider at bottom, pinpoint at top)
        const currentRadius = (1.0 - hNorm) * baseRadius;
        const angle = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * currentRadius; // volumetric distribution

        const x = treeX + r * Math.cos(angle);
        const z = treeZ + r * Math.sin(angle);

        pos[idx * 3] = x;
        pos[idx * 3 + 1] = y;
        pos[idx * 3 + 2] = z;

        // Color gradient from deep emerald base to bright cyan/gold tips
        const colorIdx = Math.floor(hNorm * (colorPalette.length - 1));
        const particleColor = colorPalette[colorIdx].clone();
        
        // Add random intensity variance
        particleColor.multiplyScalar(0.7 + Math.random() * 0.6);

        col[idx * 3] = particleColor.r;
        col[idx * 3 + 1] = particleColor.g;
        col[idx * 3 + 2] = particleColor.b;

        sz[idx] = 0.08 + Math.random() * 0.12;
        ph[idx] = Math.random() * Math.PI * 2;

        idx++;
      }
    }

    // Floating ambient fireflies
    for (let f = 0; f < 1500; f++) {
      pos[idx * 3] = (Math.random() - 0.3) * 60 - 10;
      pos[idx * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[idx * 3 + 2] = (Math.random() - 0.5) * 12;

      const fireflyColor = new THREE.Color("#67e8f9"); // Bright glowing cyan
      col[idx * 3] = fireflyColor.r;
      col[idx * 3 + 1] = fireflyColor.g;
      col[idx * 3 + 2] = fireflyColor.b;

      sz[idx] = 0.1 + Math.random() * 0.15;
      ph[idx] = Math.random() * Math.PI * 2;

      idx++;
    }

    return { positions: pos, colors: col, sizes: sz, phases: ph };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.material.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-aColor"
          args={[colors, 3]}
        />
        <bufferAttribute
          attach="attributes-aSize"
          args={[sizes, 1]}
        />
        <bufferAttribute
          attach="attributes-aPhase"
          args={[phases, 1]}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={particleVertexShader}
        fragmentShader={particleFragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
