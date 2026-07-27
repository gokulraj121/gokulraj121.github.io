"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ── Math Helper ─────────────────────────────────────────────────────────────
function smoothstep(min, max, value) {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

// ── 3D Cosmic GPU Galaxy GLSL Shaders ────────────────────────────────────────
const galaxyVert = `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aRadius;

  varying vec3 vColor;
  varying float vPhase;
  varying float vRadius;
  uniform float uTime;

  void main() {
    vColor = aColor;
    vPhase = aPhase;
    vRadius = aRadius;

    // Differential Galactic Orbital Rotation
    float orbitalSpeed = 1.2 / (1.0 + aRadius * 0.25);
    float angleOffset  = uTime * orbitalSpeed;

    float cosA = cos(angleOffset);
    float sinA = sin(angleOffset);

    vec3 p = position;
    
    // Rotate particle in 3D around Galactic Center
    float rx = p.x * cosA - p.z * sinA;
    float rz = p.x * sinA + p.z * cosA;
    p.x = rx;
    p.z = rz;

    // Add breathing wave float
    p.y += sin(uTime * 2.0 + aPhase * 12.56) * 0.15;

    // Galactic tilt (30 degrees)
    float cosTilt = 0.866; // cos(30 deg)
    float sinTilt = 0.500; // sin(30 deg)
    float newY = p.y * cosTilt - p.z * sinTilt;
    float newZ = p.y * sinTilt + p.z * cosTilt;
    p.y = newY;
    p.z = newZ;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);

    // Large, clear star point size scaling
    float sizePulse = 1.2 + sin(uTime * 4.5 + aPhase * 15.0) * 0.4;
    gl_PointSize = (aSize * sizePulse) * (2200.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const galaxyFrag = `
  varying vec3 vColor;
  varying float vPhase;
  varying float vRadius;
  uniform float uTime;
  uniform float uOpacity;

  void main() {
    vec2 coord = gl_PointCoord * 2.0 - 1.0;
    float r = length(coord);
    if (r > 1.0) discard;

    // High intensity radial glow falloff
    float coreGlow  = pow(smoothstep(1.0, 0.0, r), 0.3);
    float outerHalo = exp(-r * 2.5) * 2.0;
    float totalGlow = coreGlow + outerHalo;

    // Dynamic color spectrum shift over time
    float colorShift = sin(uTime * 1.2 + vPhase * 6.28) * 0.5 + 0.5;
    vec3 animatedColor = mix(vColor, vec3(0.0, 0.98, 1.0), colorShift * 0.35);

    // High-frequency star sparkle glints
    float sparkle = pow(sin(uTime * 8.0 + vPhase * 25.0) * 0.5 + 0.5, 3.0);
    vec3 finalColor = mix(animatedColor * 3.5, vec3(1.0, 1.0, 1.0) * 5.0, sparkle * 0.85);

    gl_FragColor = vec4(finalColor * totalGlow, totalGlow * uOpacity);
  }
`;

export default function CosmicGPUGalaxy({ progressRef }) {
  const groupRef  = useRef();
  const galaxyRef = useRef();

  // 18,000 GPU Particles arranged in a Logarithmic 4-Arm Spiral Galaxy
  const { positions, colors, sizes, phases, radii } = useMemo(() => {
    const numParticles = 18000;
    const arms = 4;
    const maxRadius = 18.0;

    const pos   = new Float32Array(numParticles * 3);
    const col   = new Float32Array(numParticles * 3);
    const sz    = new Float32Array(numParticles);
    const ph    = new Float32Array(numParticles);
    const rad   = new Float32Array(numParticles);

    // Rich Vibrant Multi-Color Cosmic Nebula Spectrum
    const colorSpectrum = [
      new THREE.Color("#00f0ff"), // Electric Cyan
      new THREE.Color("#ff00a0"), // Hot Neon Magenta
      new THREE.Color("#0055ff"), // Laser Sapphire
      new THREE.Color("#ffaa00"), // Cosmic Amber Core
      new THREE.Color("#00ffcc"), // Emerald Teal
      new THREE.Color("#ff4500"), // Supernova Solar Orange
      new THREE.Color("#ffffff"), // Pure Diamond White Star
      new THREE.Color("#9000ff"), // Deep Galactic Violet
    ];

    for (let i = 0; i < numParticles; i++) {
      // Radius distribution from core (0) to outer spiral edge (18)
      const r = Math.pow(Math.random(), 1.8) * maxRadius;
      
      const armIndex = i % arms;
      const baseArmAngle = (armIndex / arms) * Math.PI * 2;
      const spinAngle = (r / maxRadius) * 5.2; // Winding spiral arms
      
      const totalAngle = baseArmAngle + spinAngle;

      // Scatter offset around spiral arm centerline
      const scatterDist = 0.4 + r * 0.20;
      const offsetX = (Math.random() - 0.5) * scatterDist;
      const offsetZ = (Math.random() - 0.5) * scatterDist;
      const offsetY = (Math.random() - 0.5) * (1.4 * Math.exp(-r * 0.12));

      // Compute 3D spiral particle position
      const x = Math.cos(totalAngle) * r + offsetX;
      const z = Math.sin(totalAngle) * r + offsetZ;
      const y = offsetY;

      pos[i * 3]     = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      // Color assignment based on galactic distance
      let color;
      if (r < 2.2) {
        color = Math.random() > 0.4 ? colorSpectrum[3] : colorSpectrum[6]; // Gold / White Core
      } else if (r < 9.0) {
        color = colorSpectrum[i % 5];
      } else {
        color = colorSpectrum[i % colorSpectrum.length];
      }

      col[i * 3]     = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;

      // Larger particle sizes for crisp visibility
      sz[i]  = r < 2.2 ? 0.14 + Math.random() * 0.10 : 0.09 + Math.random() * 0.09;
      ph[i]  = Math.random();
      rad[i] = r;
    }

    return {
      positions: pos,
      colors: col,
      sizes: sz,
      phases: ph,
      radii: rad,
    };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 1.0 }, // Instantly visible!
    }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;

    // Ambient galactic tilt & rotation
    if (galaxyRef.current) {
      galaxyRef.current.rotation.y = t * 0.08;
      galaxyRef.current.rotation.z = Math.sin(t * 0.3) * 0.08;
    }

    if (progressRef && groupRef.current) {
      const p = progressRef.current;

      // ── Materialize as user scrolls into portal ────────────────────────────
      // Smooth fade in as progress increases from 0.15 -> 0.60
      const galaxyOpacity = smoothstep(0.15, 0.60, p);

      groupRef.current.visible = true; // Always active
      uniforms.uOpacity.value  = THREE.MathUtils.lerp(uniforms.uOpacity.value, Math.max(0.2, galaxyOpacity), 0.1);

      // Lock Z depth relative to camera
      const targetZ = state.camera.position.z - 10.0;
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.1);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -10]}>
      <group ref={galaxyRef}>
        {/* ── 18,000 GPU Particles Logarithmic 4-Arm Spiral Galaxy ── */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
            <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
            <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
            <bufferAttribute attach="attributes-aRadius" args={[radii, 1]} />
          </bufferGeometry>
          <shaderMaterial
            vertexShader={galaxyVert}
            fragmentShader={galaxyFrag}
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


