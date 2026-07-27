"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ── Math Helper ─────────────────────────────────────────────────────────────
function smoothstep(min, max, value) {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

// ── 1. Digital Ocean GLSL Shaders ────────────────────────────────────────────
const oceanVert = `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  varying vec3 vColor;
  varying float vHeight;
  uniform float uTime;

  void main() {
    vColor = aColor;

    vec3 p = position;
    // Digital Ocean wave harmonics
    float wave1 = sin(p.x * 0.35 + uTime * 1.5) * cos(p.z * 0.35 + uTime * 1.2) * 0.45;
    float wave2 = sin(p.x * 0.8 - uTime * 2.0 + aPhase * 6.28) * 0.15;
    p.y += wave1 + wave2;

    vHeight = wave1 + wave2;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * (340.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const oceanFrag = `
  varying vec3 vColor;
  varying float vHeight;
  uniform float uTime;

  void main() {
    vec2 coord = gl_PointCoord * 2.0 - 1.0;
    float r = length(coord);
    if (r > 1.0) discard;

    float alpha = smoothstep(1.0, 0.0, r);

    // Height-based bioluminescent pulse
    float waveGlow = smoothstep(-0.3, 0.5, vHeight);
    vec3 finalColor = mix(vColor, vec3(0.0, 0.94, 1.0), waveGlow * 0.6);

    gl_FragColor = vec4(finalColor, alpha * (0.6 + waveGlow * 0.4));
  }
`;

// ── 2. Digital Ocean Component ───────────────────────────────────────────────
function DigitalOcean() {
  const meshRef = useRef();

  const { positions, colors, sizes, phases } = useMemo(() => {
    const cols = 70;
    const rows = 70;
    const count = cols * rows;

    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sz  = new Float32Array(count);
    const ph  = new Float32Array(count);

    const c1 = new THREE.Color("#00f0ff");
    const c2 = new THREE.Color("#0038ff");
    const c3 = new THREE.Color("#00ffcc");

    let idx = 0;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = (i - cols / 2) * 0.35;
        const z = (j - rows / 2) * 0.35 - 5;
        const y = -3.8;

        pos[idx * 3]     = x;
        pos[idx * 3 + 1] = y;
        pos[idx * 3 + 2] = z;

        const mixColor = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
        col[idx * 3]     = mixColor.r;
        col[idx * 3 + 1] = mixColor.g;
        col[idx * 3 + 2] = mixColor.b;

        sz[idx] = 0.06 + Math.random() * 0.08;
        ph[idx] = Math.random();

        idx++;
      }
    }

    return { positions: pos, colors: col, sizes: sz, phases: ph };
  }, []);

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={oceanVert}
        fragmentShader={oceanFrag}
        uniforms={uniforms}
        transparent={true}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// ── 3. Quantum Forest Pillars Component ──────────────────────────────────────
function QuantumForest() {
  const groupRef = useRef();

  const pillars = useMemo(() => {
    const list = [];
    const count = 32;
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 18;
      const z = -18 + Math.random() * 22;
      const height = 4 + Math.random() * 5;
      const color = i % 3 === 0 ? "#00f0ff" : i % 3 === 1 ? "#a000ff" : "#00ffcc";
      list.push({ id: i, x, z, height, color });
    }
    return list;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.04;
    }
  });

  return (
    <group ref={groupRef}>
      {pillars.map((p) => (
        <group key={p.id} position={[p.x, -3.8 + p.height / 2, p.z]}>
          {/* Luminescent Stem */}
          <mesh>
            <cylinderGeometry args={[0.02, 0.04, p.height, 8]} />
            <meshBasicMaterial
              color={p.color}
              transparent={true}
              opacity={0.45}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Top Glowing Canopy Node */}
          <mesh position={[0, p.height / 2, 0]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshBasicMaterial
              color={p.color}
              transparent={true}
              opacity={0.9}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ── 4. Floating Quantum Memory Cubes Component ────────────────────────────────
function SingleMemoryCube({ cubeData }) {
  const meshRef = useRef();
  const innerRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (meshRef.current) {
      meshRef.current.rotation.x = t * cubeData.rotSpeedX + cubeData.phase;
      meshRef.current.rotation.y = t * cubeData.rotSpeedY + cubeData.phase;
      meshRef.current.position.y = cubeData.initY + Math.sin(t * 1.5 + cubeData.phase) * 0.35;
    }
    if (innerRef.current) {
      innerRef.current.rotation.x = -t * 0.8;
      innerRef.current.rotation.y = -t * 0.8;
    }
  });

  return (
    <group ref={meshRef} position={[cubeData.x, cubeData.initY, cubeData.z]} scale={cubeData.scale}>
      {/* Outer Glass Wireframe Cube */}
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          color={cubeData.color}
          wireframe={true}
          transparent={true}
          opacity={0.7}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Inner Glowing Memory Core */}
      <mesh ref={innerRef} scale={[0.5, 0.5, 0.5]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          color={cubeData.color}
          transparent={true}
          opacity={0.35}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

function FloatingMemoryCubes() {
  const cubes = useMemo(() => {
    const list = [];
    const count = 14;
    const colors = ["#00f0ff", "#a000ff", "#00ffcc", "#ff0077"];

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 12;
      const initY = (Math.random() - 0.5) * 3 + 0.5;
      const z = -16 + Math.random() * 14;
      const scale = 0.6 + Math.random() * 0.7;
      const color = colors[i % colors.length];
      const rotSpeedX = 0.2 + Math.random() * 0.5;
      const rotSpeedY = 0.2 + Math.random() * 0.5;
      const phase = Math.random() * Math.PI * 2;

      list.push({ id: i, x, initY, z, scale, color, rotSpeedX, rotSpeedY, phase });
    }
    return list;
  }, []);

  return (
    <group>
      {cubes.map((c) => (
        <SingleMemoryCube key={c.id} cubeData={c} />
      ))}
    </group>
  );
}

// ── Main Combined Component ───────────────────────────────────────────────────
export default function QuantumOceanForest({ progressRef }) {
  const groupRef = useRef();

  useFrame((state) => {
    if (progressRef && groupRef.current) {
      const p = progressRef.current;
      const vis = smoothstep(0.30, 0.60, p);
      groupRef.current.visible = vis > 0.01;

      const targetZ = state.camera.position.z - 10.0;
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.1);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -10]}>
      {/* 1. Digital Ocean Wave Field */}
      <DigitalOcean />

      {/* 2. Quantum Forest Cyber Pillars */}
      <QuantumForest />

      {/* 3. Floating Quantum Memory Cubes */}
      <FloatingMemoryCubes />
    </group>
  );
}
