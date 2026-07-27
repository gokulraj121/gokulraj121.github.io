"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ── Math Helper ─────────────────────────────────────────────────────────────
function smoothstep(min, max, value) {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

// ── Dual Left & Right Side Display GPU Particle Shaders ──────────────────────
const pillarVert = `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aSide; // -1.0 for Left, +1.0 for Right

  varying vec3 vColor;
  varying float vPhase;
  varying float vSide;
  uniform float uTime;
  uniform vec2 uMouse;

  void main() {
    vColor = aColor;
    vPhase = aPhase;
    vSide = aSide;

    vec3 p = position;

    // 1. Vertical Upward Energy Flow
    float flow = mod(p.y + uTime * aSpeed * 1.2 + aPhase * 16.0, 18.0) - 9.0;
    p.y = flow;

    // 2. Liquid Wave Oscillation framing left & right display edges
    float waveX = sin(p.y * 0.5 + uTime * 2.0 + aPhase * 6.28) * 0.25;
    float waveZ = cos(p.y * 0.4 + uTime * 1.6) * 0.25;

    p.x += waveX;
    p.z += waveZ;

    // 3. Mouse Interactive Repulsion
    float distToMouse = length(p.xy - uMouse * 6.0);
    float mousePush   = exp(-distToMouse * 0.4) * 0.4;
    p.x += aSide * mousePush;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);

    // Sleek, bright point size scaling
    float sizePulse = 1.0 + sin(uTime * 4.0 + aPhase * 12.0) * 0.3;
    gl_PointSize = (aSize * sizePulse) * (1200.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const pillarFrag = `
  varying vec3 vColor;
  varying float vPhase;
  varying float vSide;
  uniform float uTime;
  uniform float uOpacity; // Fade in after entering portal

  void main() {
    vec2 coord = gl_PointCoord * 2.0 - 1.0;
    float r = length(coord);
    if (r > 1.0) discard;

    // Multi-stage radial bloom falloff
    float coreGlow  = pow(smoothstep(1.0, 0.0, r), 0.3);
    float outerHalo = exp(-r * 2.8) * 2.0;
    float totalGlow = coreGlow + outerHalo;

    // Color animation over time
    float colorShift = sin(uTime * 1.5 + vPhase * 6.28) * 0.5 + 0.5;
    vec3 animatedColor = mix(vColor, vec3(1.0, 1.0, 1.0), colorShift * 0.3);

    // High frequency energy sparkle pulse
    float sparkle = pow(sin(uTime * 7.0 + vPhase * 20.0) * 0.5 + 0.5, 3.0);
    vec3 finalColor = mix(animatedColor * 3.0, vec3(1.0, 1.0, 1.0) * 4.5, sparkle * 0.75);

    gl_FragColor = vec4(finalColor * totalGlow, totalGlow * uOpacity);
  }
`;

export default function SidePillarParticles({ progressRef }) {
  const groupRef = useRef();
  const mousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      mousePos.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mousePos.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // 14,000 GPU Particles framing Left and Right Display Edges
  const { positions, colors, sizes, phases, speeds, sides } = useMemo(() => {
    const countPerSide = 7000;
    const totalCount   = countPerSide * 2; // 14,000 total

    const pos  = new Float32Array(totalCount * 3);
    const col  = new Float32Array(totalCount * 3);
    const sz   = new Float32Array(totalCount);
    const ph   = new Float32Array(totalCount);
    const spd  = new Float32Array(totalCount);
    const sd   = new Float32Array(totalCount);

    const leftPalette = [
      new THREE.Color("#00f0ff"), // Electric Cyan
      new THREE.Color("#0055ff"), // Laser Sapphire
      new THREE.Color("#00ffcc"), // Emerald Teal
      new THREE.Color("#ffffff"), // Pure Diamond White
    ];

    const rightPalette = [
      new THREE.Color("#ff00a0"), // Hot Neon Magenta
      new THREE.Color("#9000ff"), // Deep Galactic Violet
      new THREE.Color("#ff4500"), // Supernova Orange
      new THREE.Color("#ffffff"), // Pure Diamond White
    ];

    let idx = 0;

    // ── 1. LEFT SIDE PILLAR (X = -2.6 to -3.8) ─────────────────────────────
    for (let i = 0; i < countPerSide; i++) {
      const x = -2.6 - Math.random() * 1.2;   // Perfectly placed on Left Viewport Margin
      const y = (Math.random() - 0.5) * 18.0; // Vertical height span
      const z = -2.0 - Math.random() * 26.0;  // Depth stretch

      pos[idx * 3]     = x;
      pos[idx * 3 + 1] = y;
      pos[idx * 3 + 2] = z;

      const color = leftPalette[i % leftPalette.length];
      col[idx * 3]     = color.r;
      col[idx * 3 + 1] = color.g;
      col[idx * 3 + 2] = color.b;

      sz[idx]  = 0.05 + Math.random() * 0.05;
      ph[idx]  = Math.random();
      spd[idx] = 0.8 + Math.random() * 1.0;
      sd[idx]  = -1.0;

      idx++;
    }

    // ── 2. RIGHT SIDE PILLAR (X = +2.6 to +3.8) ────────────────────────────
    for (let i = 0; i < countPerSide; i++) {
      const x = 2.6 + Math.random() * 1.2;    // Perfectly placed on Right Viewport Margin
      const y = (Math.random() - 0.5) * 18.0; // Vertical height span
      const z = -2.0 - Math.random() * 26.0;  // Depth stretch

      pos[idx * 3]     = x;
      pos[idx * 3 + 1] = y;
      pos[idx * 3 + 2] = z;

      const color = rightPalette[i % rightPalette.length];
      col[idx * 3]     = color.r;
      col[idx * 3 + 1] = color.g;
      col[idx * 3 + 2] = color.b;

      sz[idx]  = 0.05 + Math.random() * 0.05;
      ph[idx]  = Math.random();
      spd[idx] = 0.8 + Math.random() * 1.0;
      sd[idx]  = 1.0;

      idx++;
    }

    return { positions: pos, colors: col, sizes: sz, phases: ph, speeds: spd, sides: sd };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uOpacity: { value: 0.0 }, // 100% INVISIBLE on initial load!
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

      // ── STRICT PORTAL VISIBILITY RULE ─────────────────────────────────────
      // BEFORE SCROLL (p < 0.35): 100% INVISIBLE (Only white portal ring + hero text visible!)
      // INSIDE PORTAL AFTER SCROLL (p >= 0.35 -> 1.0): Materializes smoothly inside the portal!
      const portalOpacity = smoothstep(0.35, 0.85, p);

      if (portalOpacity <= 0.001) {
        groupRef.current.visible = false;
        uniforms.uOpacity.value  = 0.0;
      } else {
        groupRef.current.visible = true;
        uniforms.uOpacity.value  = THREE.MathUtils.lerp(uniforms.uOpacity.value, portalOpacity, 0.1);
      }

      const targetZ = state.camera.position.z - 8.0;
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.1);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -8]} visible={false}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
          <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
          <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
          <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
          <bufferAttribute attach="attributes-aSide" args={[sides, 1]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={pillarVert}
          fragmentShader={pillarFrag}
          uniforms={uniforms}
          transparent={true}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
