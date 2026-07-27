"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ── Math Helper ─────────────────────────────────────────────────────────────
function smoothstep(min, max, value) {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

// ── 3D GPU Particle Orbit GLSL Shaders ───────────────────────────────────────
const orbitVert = `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aRadius;
  attribute float aSpeed;
  attribute float aRingId;

  varying vec3 vColor;
  varying float vPhase;
  varying float vRingId;
  uniform float uTime;

  void main() {
    vColor = aColor;
    vPhase = aPhase;
    vRingId = aRingId;

    // Calculate orbital particle position around the center
    float currentAngle = aPhase * 6.283185 + uTime * aSpeed;
    
    // Orbital plane geometry with slight wave wobble
    float wobble = sin(uTime * 2.0 + aPhase * 12.56) * 0.25;
    
    float x = cos(currentAngle) * aRadius;
    float z = sin(currentAngle) * aRadius;
    float y = wobble + sin(currentAngle * 3.0 + uTime) * 0.15;

    vec3 p = vec3(x, y, z);

    // Apply orbital ring tilt (Ring 2 tilted 25 degrees)
    if (aRingId > 1.5) {
      float cosTilt = 0.906; // cos(25 deg)
      float sinTilt = 0.422; // sin(25 deg)
      float newY = p.y * cosTilt - p.z * sinTilt;
      float newZ = p.y * sinTilt + p.z * cosTilt;
      p.y = newY;
      p.z = newZ;
    }

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);

    // Particle point size scaling with orbital pulse
    float sizePulse = 1.0 + sin(uTime * 4.0 + aPhase * 10.0) * 0.35;
    gl_PointSize = (aSize * sizePulse) * (640.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const orbitFrag = `
  varying vec3 vColor;
  varying float vPhase;
  varying float vRingId;
  uniform float uTime;
  uniform float uOpacity; // Fade in after entering portal

  void main() {
    vec2 coord = gl_PointCoord * 2.0 - 1.0;
    float r = length(coord);
    if (r > 1.0) discard;

    // Multi-stage hyper exponential radial glow falloff
    float coreGlow  = pow(smoothstep(1.0, 0.0, r), 0.25);
    float outerHalo = exp(-r * 2.8) * 2.0;
    float totalGlow = coreGlow + outerHalo;

    // Color shifting spectrum along orbital rotation
    float colorShift = sin(uTime * 1.5 + vPhase * 6.28) * 0.5 + 0.5;
    vec3 animatedColor = mix(vColor, vec3(0.0, 0.98, 1.0), colorShift * 0.4);

    // Firing electrical energy pulse along the orbit
    float pulse = pow(sin(uTime * 8.0 + vPhase * 20.0) * 0.5 + 0.5, 3.0);
    vec3 finalColor = mix(animatedColor * 2.5, vec3(1.0, 1.0, 1.0) * 4.0, pulse * 0.85);

    gl_FragColor = vec4(finalColor * totalGlow, totalGlow * uOpacity);
  }
`;

export default function GPUParticleOrbit({ progressRef }) {
  const groupRef = useRef();
  const orbitRef = useRef();

  // 8,500 GPU Particles arranged in 3 Concentric Celestial Orbit Rings
  const { positions, colors, sizes, phases, radii, speeds, ringIds } = useMemo(() => {
    const numParticles = 8500;

    const pos   = new Float32Array(numParticles * 3);
    const col   = new Float32Array(numParticles * 3);
    const sz    = new Float32Array(numParticles);
    const ph    = new Float32Array(numParticles);
    const rad   = new Float32Array(numParticles);
    const spd   = new Float32Array(numParticles);
    const rIds  = new Float32Array(numParticles);

    const palette = [
      new THREE.Color("#00f0ff"), // Electric Cyan
      new THREE.Color("#ff00aa"), // Hot Neon Magenta
      new THREE.Color("#0055ff"), // Laser Sapphire
      new THREE.Color("#00ffcc"), // Emerald Teal
    ];

    for (let i = 0; i < numParticles; i++) {
      // Determine which ring: 0 -> Inner Laser Ring, 1 -> Main Tilted Ring, 2 -> Outer Halo Ring
      let ringId = 0;
      let baseRadius = 3.8;
      let speed = 1.4;

      const rand = Math.random();
      if (rand < 0.3) {
        ringId = 1; // Inner Ring
        baseRadius = 3.5 + (Math.random() - 0.5) * 0.4;
        speed = 1.8;
      } else if (rand < 0.75) {
        ringId = 2; // Main Tilted Ring
        baseRadius = 6.2 + (Math.random() - 0.5) * 1.2;
        speed = 0.9;
      } else {
        ringId = 3; // Outer Halo Counter-Rotating Ring
        baseRadius = 9.0 + (Math.random() - 0.5) * 1.6;
        speed = -0.6; // Counter-rotate!
      }

      pos[i * 3]     = 0;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = 0;

      const color = palette[Math.floor(Math.random() * palette.length)];
      col[i * 3]     = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;

      sz[i]   = 0.06 + Math.random() * 0.08;
      ph[i]   = Math.random();
      rad[i]  = baseRadius;
      spd[i]  = speed;
      rIds[i] = ringId;
    }

    return {
      positions: pos,
      colors: col,
      sizes: sz,
      phases: ph,
      radii: rad,
      speeds: spd,
      ringIds: rIds,
    };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0.0 }, // 100% invisible on initial load!
    }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;

    // Ambient orbit group rotation
    if (orbitRef.current) {
      orbitRef.current.rotation.y = t * 0.15;
      orbitRef.current.rotation.x = Math.sin(t * 0.4) * 0.12;
    }

    if (progressRef && groupRef.current) {
      const p = progressRef.current;

      // ── Materialize ONLY AFTER completing the portal scroll sequence ──────
      // Scroll < 0.35: 100% INVISIBLE
      // Scroll >= 0.35 -> 0.90: Orbit ring materializes into view inside the portal!
      const orbitOpacity = smoothstep(0.35, 0.85, p);

      groupRef.current.visible = orbitOpacity > 0.001;
      uniforms.uOpacity.value  = THREE.MathUtils.lerp(uniforms.uOpacity.value, orbitOpacity, 0.1);

      // Lock Z depth relative to camera
      const targetZ = state.camera.position.z - 11.0;
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.1);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -11]} visible={false}>
      <group ref={orbitRef}>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
            <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
            <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
            <bufferAttribute attach="attributes-aRadius" args={[radii, 1]} />
            <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
            <bufferAttribute attach="attributes-aRingId" args={[ringIds, 1]} />
          </bufferGeometry>
          <shaderMaterial
            vertexShader={orbitVert}
            fragmentShader={orbitFrag}
            uniforms={uniforms}
            transparent={true}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>

        {/* Inner Volumetric Core Sphere Light */}
        <mesh scale={[1.2, 1.2, 1.2]}>
          <sphereGeometry args={[1.0, 32, 32]} />
          <meshBasicMaterial
            color="#00f0ff"
            transparent={true}
            opacity={0.15}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
