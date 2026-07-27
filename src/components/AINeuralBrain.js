"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ── Math Helpers ─────────────────────────────────────────────────────────────
function smoothstep(min, max, value) {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

// ── GLSL Shaders for 6,000+ GPU Neural Particles ─────────────────────────────
const particleVert = `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aHemisphere;

  varying vec3 vColor;
  varying float vPhase;
  uniform float uTime;

  // Simple 3D Noise for living brain breathing
  float hash(float n) { return fract(sin(n) * 43758.5453123); }
  float noise(vec3 x) {
    vec3 p = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n = p.x + p.y * 57.0 + 113.0 * p.z;
    return mix(mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
                   mix(hash(n + 57.0), hash(n + 58.0), f.x), f.y),
               mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
                   mix(hash(n + 170.0), hash(n + 171.0), f.x), f.y), f.z);
  }

  void main() {
    vColor = aColor;
    vPhase = aPhase;

    vec3 p = position;

    // Organic living brain pulsation using noise
    float n = noise(p * 1.5 + vec3(uTime * 0.4));
    p += normalize(p) * (n * 0.18 + sin(uTime * 2.0 + aPhase * 6.28) * 0.06);

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * (360.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const particleFrag = `
  varying vec3 vColor;
  varying float vPhase;
  uniform float uTime;

  void main() {
    vec2 coord = gl_PointCoord * 2.0 - 1.0;
    float r = length(coord);
    if (r > 1.0) discard;

    // Soft radial glow
    float alpha = smoothstep(1.0, 0.0, r);

    // Firing neural pulse glint
    float pulse = sin(uTime * 4.0 + vPhase * 12.56) * 0.5 + 0.5;
    vec3 finalColor = mix(vColor, vec3(1.0, 1.0, 1.0), pulse * 0.6);

    gl_FragColor = vec4(finalColor, alpha * (0.85 + pulse * 0.15));
  }
`;

// ── GLSL Shaders for Curved Mathematical Synapse Connection Lines ─────────────
const lineVert = `
  attribute float aProgress;
  attribute vec3 aColor;
  varying float vProgress;
  varying vec3 vColor;
  uniform float uTime;

  void main() {
    vProgress = aProgress;
    vColor = aColor;

    vec3 p = position;
    // Slight organic sine wave along connection paths
    p.y += sin(uTime * 2.0 + aProgress * 10.0) * 0.04;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const lineFrag = `
  varying float vProgress;
  varying vec3 vColor;
  uniform float uTime;

  void main() {
    // Data packet signal zipping through synapse connection curve
    float dataPulse = fract(vProgress * 3.0 - uTime * 1.2);
    float pulseGlow = smoothstep(0.0, 0.15, dataPulse) * smoothstep(0.3, 0.15, dataPulse);

    vec3 finalColor = mix(vColor, vec3(1.0, 1.0, 1.0), pulseGlow * 0.8);
    float alpha = 0.25 + pulseGlow * 0.75;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export default function AINeuralBrain({ progressRef }) {
  const groupRef  = useRef();
  const brainRef  = useRef();
  const linesRef  = useRef();

  // 1. Generate 6,400 GPU Particles arranged in an AI Neural Brain Topology
  const { particlePos, particleCols, particleSizes, particlePhases, nodePositions } = useMemo(() => {
    const num = 6400;
    const pos = new Float32Array(num * 3);
    const col = new Float32Array(num * 3);
    const sz  = new Float32Array(num);
    const ph  = new Float32Array(num);

    const keyNodes = [];

    const palette = [
      new THREE.Color("#00f0ff"), // Electric Cyan
      new THREE.Color("#a000ff"), // Deep Violet / Purple
      new THREE.Color("#00ffcc"), // Neon Emerald Teal
      new THREE.Color("#ffffff"), // Pure Firing White
    ];

    for (let i = 0; i < num; i++) {
      // Determine Left vs Right hemisphere (-1 or +1)
      const isLeft = Math.random() > 0.5;
      const xSign = isLeft ? -1 : 1;

      // Brain Parametric Ellipsoid Formula + Cortical Folds
      const u = Math.random() * Math.PI * 2;
      const v = (Math.random() - 0.5) * Math.PI;
      const r = 1.8 + Math.sin(u * 6.0) * 0.15 + Math.cos(v * 8.0) * 0.15;

      // Hemispheric offset
      let x = (Math.cos(v) * Math.cos(u) * 1.4 + xSign * 0.75) * (r / 2.0);
      let y = (Math.sin(v) * 1.8) * (r / 2.0);
      let z = (Math.cos(v) * Math.sin(u) * 2.2) * (r / 2.0);

      // Cerebellum & Stem structure at the bottom back
      if (Math.random() < 0.2) {
        x = (Math.random() - 0.5) * 1.2;
        y = -1.2 - Math.random() * 1.0;
        z = -0.6 - Math.random() * 1.0;
      }

      pos[i * 3]     = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      // Save key nodes for synapse line connections
      if (i < 240) {
        keyNodes.push(new THREE.Vector3(x, y, z));
      }

      const color = palette[Math.floor(Math.random() * palette.length)];
      col[i * 3]     = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;

      sz[i] = 0.05 + Math.random() * 0.12;
      ph[i] = Math.random();
    }

    return {
      particlePos: pos,
      particleCols: col,
      particleSizes: sz,
      particlePhases: ph,
      nodePositions: keyNodes,
    };
  }, []);

  // 2. Generate 200+ Curved Mathematical Lines connecting Neural Nodes
  const { linePositions, lineProgress, lineColors } = useMemo(() => {
    const numCurves = 220;
    const segsPerCurve = 24;
    const totalVerts = numCurves * segsPerCurve;

    const pos = new Float32Array(totalVerts * 3);
    const prog = new Float32Array(totalVerts);
    const col = new Float32Array(totalVerts * 3);

    const palette = [
      new THREE.Color("#00f0ff"),
      new THREE.Color("#a000ff"),
      new THREE.Color("#00ffcc"),
    ];

    let vertIndex = 0;

    for (let c = 0; c < numCurves; c++) {
      // Pick two node points
      const n1 = nodePositions[Math.floor(Math.random() * nodePositions.length)];
      const n2 = nodePositions[Math.floor(Math.random() * nodePositions.length)];

      if (!n1 || !n2) continue;

      // Curved Bezier Control Point popping outwards
      const mid = new THREE.Vector3().addVectors(n1, n2).multiplyScalar(0.5);
      mid.add(new THREE.Vector3(
        (Math.random() - 0.5) * 1.5,
        (Math.random() - 0.5) * 1.5,
        (Math.random() - 0.5) * 1.5
      ));

      const curveColor = palette[Math.floor(Math.random() * palette.length)];

      for (let s = 0; s < segsPerCurve; s++) {
        const t = s / (segsPerCurve - 1);

        // Quadratic Bezier Formula: B(t) = (1-t)^2 P0 + 2(1-t)t P1 + t^2 P2
        const p0 = n1.clone().multiplyScalar((1 - t) * (1 - t));
        const p1 = mid.clone().multiplyScalar(2 * (1 - t) * t);
        const p2 = n2.clone().multiplyScalar(t * t);
        const pt = p0.add(p1).add(p2);

        pos[vertIndex * 3]     = pt.x;
        pos[vertIndex * 3 + 1] = pt.y;
        pos[vertIndex * 3 + 2] = pt.z;

        prog[vertIndex] = t;

        col[vertIndex * 3]     = curveColor.r;
        col[vertIndex * 3 + 1] = curveColor.g;
        col[vertIndex * 3 + 2] = curveColor.b;

        vertIndex++;
      }
    }

    return {
      linePositions: pos,
      lineProgress: prog,
      lineColors: col,
    };
  }, [nodePositions]);

  // Uniforms
  const particleUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const lineUniforms     = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    particleUniforms.uTime.value = t;
    lineUniforms.uTime.value     = t;

    if (brainRef.current) {
      // Living neural brain rotation
      brainRef.current.rotation.y = t * 0.12;
      brainRef.current.rotation.x = Math.sin(t * 0.3) * 0.08;
    }

    if (progressRef && groupRef.current) {
      const p = progressRef.current;
      // Neural brain appears smoothly as user enters portal (progress 0.35 -> 1.0+)
      const portalVis = smoothstep(0.30, 0.60, p);
      groupRef.current.visible = portalVis > 0.01;

      // Lock neural brain Z depth relative to camera position
      const targetZ = state.camera.position.z - 12.0;
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.1);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -12]}>
      <group ref={brainRef}>
        {/* ── 1. 6,000+ GPU Particles forming AI Brain Lobe Cortices ── */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[particlePos, 3]} />
            <bufferAttribute attach="attributes-aColor" args={[particleCols, 3]} />
            <bufferAttribute attach="attributes-aSize" args={[particleSizes, 1]} />
            <bufferAttribute attach="attributes-aPhase" args={[particlePhases, 1]} />
          </bufferGeometry>
          <shaderMaterial
            vertexShader={particleVert}
            fragmentShader={particleFrag}
            uniforms={particleUniforms}
            transparent={true}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>

        {/* ── 2. Curved Mathematical Synapse Connection Lines ── */}
        <lineSegments ref={linesRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
            <bufferAttribute attach="attributes-aProgress" args={[lineProgress, 1]} />
            <bufferAttribute attach="attributes-aColor" args={[lineColors, 3]} />
          </bufferGeometry>
          <shaderMaterial
            vertexShader={lineVert}
            fragmentShader={lineFrag}
            uniforms={lineUniforms}
            transparent={true}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>

        {/* ── 3. Volumetric Glowing Neural Core ── */}
        <mesh scale={[1.8, 1.4, 2.0]}>
          <sphereGeometry args={[1.0, 32, 32]} />
          <meshBasicMaterial
            color="#00f0ff"
            transparent={true}
            opacity={0.12}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
