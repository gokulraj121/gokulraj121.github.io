"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ── Towering 3D Vertical DNA Shader ─────────────────────────────────────────
const dnaVertexShader = `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aType; // 0: Backbone 1, 1: Backbone 2, 2: Base Pairs, 3: Ambient Sparks
  
  varying vec3 vColor;
  varying float vType;
  uniform float uTime;

  void main() {
    vColor = aColor;
    vType = aType;
    
    vec3 pos = position;
    
    // Continuous rotation around vertical Y axis
    float angle = uTime * 0.35 + pos.y * 0.22;
    float cosA = cos(angle);
    float sinA = sin(angle);
    
    if (aType < 3.0) {
      float newX = pos.x * cosA - pos.z * sinA;
      float newZ = pos.x * sinA + pos.z * cosA;
      pos.x = newX;
      pos.z = newZ;
    } else {
      pos.y += sin(uTime * 0.7 + aPhase) * 0.3;
      pos.x += cos(uTime * 0.5 + aPhase) * 0.2;
    }

    // Natural helical wave pulsation
    pos.x += sin(uTime * 1.5 + pos.y * 1.2) * 0.05;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * (380.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const dnaFragmentShader = `
  varying vec3 vColor;
  varying float vType;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;
    
    float z = sqrt(1.0 - r2);
    vec3 normal = vec3(p.x, -p.y, z);

    vec3 lightDir = normalize(vec3(0.6, 0.8, 1.0));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);

    float diff = max(0.2, dot(normal, lightDir));
    vec3 reflectDir = reflect(-lightDir, normal);
    float spec = pow(max(0.0, dot(reflectDir, viewDir)), 32.0);
    float rim = pow(1.0 - z, 3.0);

    vec3 color = vColor * diff;
    color += vec3(0.95, 0.95, 1.0) * spec * 0.85;
    color += vColor * rim * 0.5;

    float alpha = smoothstep(1.0, 0.85, r2);
    gl_FragColor = vec4(color, alpha * 0.95);
  }
`;

export default function ParticleDNA() {
  const pointsRef = useRef();

  // Generate 36,000 particles forming a towering vertical DNA helix extending 160 units long (Header to Bottom)
  const { positions, colors, sizes, phases, types } = useMemo(() => {
    const totalLength = 160; // Spans header all the way to bottom footer!
    const helixRadius = 2.4;
    const strandAngleOffset = (140.0 * Math.PI) / 180.0; // B-DNA Minor Groove

    const backboneParticles = 12000;
    const basePairParticles = 10000;
    const ambientParticles = 4000;
    
    const total = backboneParticles * 2 + basePairParticles + ambientParticles;

    const pos = new Float32Array(total * 3);
    const col = new Float32Array(total * 3);
    const sz = new Float32Array(total);
    const ph = new Float32Array(total);
    const tp = new Float32Array(total);

    let idx = 0;

    const platinumWhite = new THREE.Color("#ffffff");
    const liquidSilver = new THREE.Color("#cbd5e1");
    const darkSlate = new THREE.Color("#475569");
    const metallicSteel = new THREE.Color("#94a3b8");

    // 1 & 2. Sugar-Phosphate Backbones
    for (let i = 0; i < backboneParticles; i++) {
      const progress = (i / backboneParticles) * totalLength - totalLength / 2;
      const t = (i / backboneParticles) * Math.PI * 48; // 24 full turns

      // Strand 1
      const x1 = helixRadius * Math.cos(t);
      const z1 = helixRadius * Math.sin(t);
      const y1 = progress;

      pos[idx * 3] = x1 + (Math.random() - 0.5) * 0.35;
      pos[idx * 3 + 1] = y1 + (Math.random() - 0.5) * 0.35;
      pos[idx * 3 + 2] = z1 + (Math.random() - 0.5) * 0.35;

      col[idx * 3] = platinumWhite.r;
      col[idx * 3 + 1] = platinumWhite.g;
      col[idx * 3 + 2] = platinumWhite.b;

      sz[idx] = 0.09 + Math.random() * 0.07;
      ph[idx] = Math.random() * Math.PI * 2;
      tp[idx] = 0.0;
      idx++;

      // Strand 2 (Offset by 140deg)
      const x2 = helixRadius * Math.cos(t + strandAngleOffset);
      const z2 = helixRadius * Math.sin(t + strandAngleOffset);
      const y2 = progress;

      pos[idx * 3] = x2 + (Math.random() - 0.5) * 0.35;
      pos[idx * 3 + 1] = y2 + (Math.random() - 0.5) * 0.35;
      pos[idx * 3 + 2] = z2 + (Math.random() - 0.5) * 0.35;

      col[idx * 3] = darkSlate.r;
      col[idx * 3 + 1] = darkSlate.g;
      col[idx * 3 + 2] = darkSlate.b;

      sz[idx] = 0.09 + Math.random() * 0.07;
      ph[idx] = Math.random() * Math.PI * 2;
      tp[idx] = 1.0;
      idx++;
    }

    // 3. Nucleobase Pair Rungs
    const basePairRungs = 320;
    const particlesPerRung = Math.floor(basePairParticles / basePairRungs);

    for (let r = 0; r < basePairRungs; r++) {
      const progress = (r / basePairRungs) * totalLength - totalLength / 2;
      const t = (r / basePairRungs) * Math.PI * 48;

      const p1 = new THREE.Vector3(helixRadius * Math.cos(t), progress, helixRadius * Math.sin(t));
      const p2 = new THREE.Vector3(helixRadius * Math.cos(t + strandAngleOffset), progress, helixRadius * Math.sin(t + strandAngleOffset));

      for (let p = 0; p < particlesPerRung; p++) {
        const lerpFactor = Math.random();
        const pt = new THREE.Vector3().lerpVectors(p1, p2, lerpFactor);

        pos[idx * 3] = pt.x + (Math.random() - 0.5) * 0.18;
        pos[idx * 3 + 1] = pt.y + (Math.random() - 0.5) * 0.18;
        pos[idx * 3 + 2] = pt.z + (Math.random() - 0.5) * 0.18;

        const c = metallicSteel.clone().lerp(platinumWhite, lerpFactor);
        col[idx * 3] = c.r;
        col[idx * 3 + 1] = c.g;
        col[idx * 3 + 2] = c.b;

        sz[idx] = 0.065 + Math.random() * 0.055;
        ph[idx] = Math.random() * Math.PI * 2;
        tp[idx] = 2.0;
        idx++;
      }
    }

    // 4. Ambient Liquid Mercury Droplets
    for (let a = 0; a < ambientParticles; a++) {
      pos[idx * 3] = (Math.random() - 0.5) * 20;
      pos[idx * 3 + 1] = (Math.random() - 0.5) * totalLength;
      pos[idx * 3 + 2] = (Math.random() - 0.5) * 15;

      const c = metallicSteel.clone().lerp(liquidSilver, Math.random());
      col[idx * 3] = c.r;
      col[idx * 3 + 1] = c.g;
      col[idx * 3 + 2] = c.b;

      sz[idx] = 0.05 + Math.random() * 0.08;
      ph[idx] = Math.random() * Math.PI * 2;
      tp[idx] = 3.0;
      idx++;
    }

    return { positions: pos, colors: col, sizes: sz, phases: ph, types: tp };
  }, []);

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.material.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points ref={pointsRef} rotation={[0, 0, 0]} position={[0, 0, -2.5]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        <bufferAttribute attach="attributes-aType" args={[types, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={dnaVertexShader}
        fragmentShader={dnaFragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
      />
    </points>
  );
}
