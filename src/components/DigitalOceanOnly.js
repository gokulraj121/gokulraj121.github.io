"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ── Math Helper ─────────────────────────────────────────────────────────────
function smoothstep(min, max, value) {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

// ── Ultra-High Emission Curved Ocean Path GLSL Shaders ───────────────────────
const oceanVert = `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aEdge;
  varying vec3 vColor;
  varying float vHeight;
  varying float vPhase;
  varying float vEdge;
  uniform float uTime;
  uniform vec2 uMouse;

  void main() {
    vColor = aColor;
    vPhase = aPhase;
    vEdge = aEdge;

    vec3 p = position;

    // 1. S-Curve Path Bending Math along Z-axis
    float curveBend = sin(p.z * 0.16 + uTime * 0.3) * 3.4 + cos(p.z * 0.08) * 1.5;
    p.x += curveBend;

    // 2. Flat Path Surface with Micro-Liquid Ripples
    float ripple1 = sin(p.x * 1.2 + uTime * 2.5) * cos(p.z * 0.35 + uTime * 1.8) * 0.12;
    float ripple2 = sin((p.x + p.z) * 0.8 - uTime * 3.0 + aPhase * 6.28) * 0.06;
    
    // 3. Interactive Mouse Ripple
    float distToMouse = length(p.xz - uMouse * 8.0);
    float mouseWave = sin(distToMouse * 2.5 - uTime * 6.0) * exp(-distToMouse * 0.35) * 0.35;

    float totalWave = ripple1 + ripple2 + mouseWave;
    p.y += totalWave;
    vHeight = totalWave;

    vec4 worldPosition = modelMatrix * vec4(p, 1.0);
    vec4 mvPosition = viewMatrix * worldPosition;

    // Point size for bright emission
    float sizePulse = 1.4 + sin(uTime * 4.5 + aPhase * 12.56) * 0.4 + aEdge * 0.8;
    gl_PointSize = (aSize * sizePulse) * (760.0 / -mvPosition.z);
    
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const oceanFrag = `
  varying vec3 vColor;
  varying float vHeight;
  varying float vPhase;
  varying float vEdge;
  uniform float uTime;
  uniform float uOpacity; // Fade in after entering portal

  void main() {
    vec2 coord = gl_PointCoord * 2.0 - 1.0;
    float r = length(coord);
    if (r > 1.0) discard;

    // Ultra Bright Radial Falloff
    float coreGlow  = pow(smoothstep(1.0, 0.0, r), 0.25);
    float outerHalo = exp(-r * 2.5) * 2.2;
    float totalGlow = coreGlow + outerHalo;

    // High Emission Color Palette (Cyan, Electric Sapphire, Magenta, Teal)
    float colorShift = sin(uTime * 1.2 + vPhase * 6.28) * 0.5 + 0.5;
    vec3 neonCyan     = vec3(0.0, 1.0, 1.0) * 2.8;
    vec3 neonMagenta  = vec3(1.0, 0.0, 0.8) * 2.8;
    vec3 neonSapphire = vec3(0.1, 0.45, 1.0) * 2.8;

    vec3 baseEmission = mix(neonCyan, neonSapphire, colorShift);
    if (vEdge > 0.5) {
      baseEmission = mix(baseEmission, neonMagenta, 0.85);
    }

    // Firing electrical energy pulse along path
    float energyPulse = pow(sin(uTime * 7.0 + vPhase * 10.0) * 0.5 + 0.5, 2.5);
    vec3 finalColor   = mix(baseEmission, vec3(1.0, 1.0, 1.0) * 4.0, energyPulse * 0.7);

    gl_FragColor = vec4(finalColor * totalGlow, totalGlow * uOpacity);
  }
`;

export default function DigitalOceanOnly({ progressRef }) {
  const groupRef = useRef();
  const oceanRef = useRef();
  const mousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      mousePos.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mousePos.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // 14,400 GPU Particles arranged in a 60-wide x 240-long Continuous Path
  const { positions, colors, sizes, phases, edges } = useMemo(() => {
    const widthCount  = 60;  // 60 particles across path width
    const lengthCount = 240; // 240 particles along path length
    const count = widthCount * lengthCount;

    const pos  = new Float32Array(count * 3);
    const col  = new Float32Array(count * 3);
    const sz   = new Float32Array(count);
    const ph   = new Float32Array(count);
    const edg  = new Float32Array(count);

    const palette = [
      new THREE.Color("#00f0ff"), // Electric Cyan
      new THREE.Color("#0055ff"), // Neon Sapphire
      new THREE.Color("#ff00a0"), // Deep Magenta Purple
      new THREE.Color("#00ffcc"), // Emerald Teal
    ];

    let idx = 0;
    for (let l = 0; l < lengthCount; l++) {
      // Extend Z from +14.0 (behind/under camera) down to -45.0 (deep horizon)
      const z = 14.0 - (l / lengthCount) * 59.0;

      for (let w = 0; w < widthCount; w++) {
        const u = w / (widthCount - 1);
        const x = (u - 0.5) * 7.2;     // Path width 7.2 units
        const y = -1.6;                // Y height touching bottom edge of viewport

        pos[idx * 3]     = x;
        pos[idx * 3 + 1] = y;
        pos[idx * 3 + 2] = z;

        const isEdge = Math.abs(u - 0.5) > 0.40 ? 1.0 : 0.0;
        edg[idx] = isEdge;

        const mixColor = palette[(w + l) % palette.length];
        col[idx * 3]     = mixColor.r;
        col[idx * 3 + 1] = mixColor.g;
        col[idx * 3 + 2] = mixColor.b;

        sz[idx] = isEdge ? 0.095 + Math.random() * 0.06 : 0.065 + Math.random() * 0.06;
        ph[idx] = Math.random();

        idx++;
      }
    }

    return { positions: pos, colors: col, sizes: sz, phases: ph, edges: edg };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uOpacity: { value: 0.0 },
    }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;

    uniforms.uMouse.value.x += (mousePos.current.x - uniforms.uMouse.value.x) * 0.08;
    uniforms.uMouse.value.y += (mousePos.current.y - uniforms.uMouse.value.y) * 0.08;

    if (progressRef && groupRef.current) {
      const p = progressRef.current;

      const pathOpacity = smoothstep(0.35, 0.75, p);
      
      groupRef.current.visible = pathOpacity > 0.001;
      uniforms.uOpacity.value  = THREE.MathUtils.lerp(uniforms.uOpacity.value, pathOpacity, 0.1);

      // Lock Z offset so front particles (+14.0) extend directly under the camera lens with ZERO gap!
      const targetZ = state.camera.position.z - 4.0;
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.1);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -4]} visible={false}>
      <group ref={oceanRef}>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
            <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
            <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
            <bufferAttribute attach="attributes-aEdge" args={[edges, 1]} />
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
      </group>
    </group>
  );
}








