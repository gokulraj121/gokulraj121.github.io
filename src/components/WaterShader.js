"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ── Deep Dark Water GLSL Shaders ─────────────────────────────────────────────
const waterVert = `
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;
  varying float vElevation;

  // Classic Perlin-style noise via smooth hash
  vec2 hash2(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(dot(hash2(i + vec2(0,0)), f - vec2(0,0)),
          dot(hash2(i + vec2(1,0)), f - vec2(1,0)), u.x),
      mix(dot(hash2(i + vec2(0,1)), f - vec2(0,1)),
          dot(hash2(i + vec2(1,1)), f - vec2(1,1)), u.x), u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    vec2 shift = vec2(100.0);
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
    for (int i = 0; i < 6; i++) {
      v += a * noise(p);
      p = rot * p * 2.0 + shift;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Multi-layered wave displacement
    float t = uTime * 0.4;
    float wave1 = fbm(pos.xz * 0.6 + t * vec2(1.0, 0.5));
    float wave2 = fbm(pos.xz * 1.2 - t * vec2(0.7, 1.0) + 3.0);
    float wave3 = sin(pos.x * 2.0 + t * 1.5) * 0.08 + cos(pos.z * 1.8 + t * 1.2) * 0.06;

    float elevation = wave1 * 0.28 + wave2 * 0.14 + wave3;
    vElevation = elevation;
    pos.y += elevation;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const waterFrag = `
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;
  varying float vElevation;

  vec2 hash2(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(dot(hash2(i + vec2(0,0)), f - vec2(0,0)),
          dot(hash2(i + vec2(1,0)), f - vec2(1,0)), u.x),
      mix(dot(hash2(i + vec2(0,1)), f - vec2(0,1)),
          dot(hash2(i + vec2(1,1)), f - vec2(1,1)), u.x), u.y
    );
  }

  void main() {
    float t = uTime * 0.3;
    
    // Ripple normal map via two scrolling noise layers
    float ripple1 = noise(vUv * 8.0 + t * vec2(0.5, 0.3));
    float ripple2 = noise(vUv * 14.0 - t * vec2(0.3, 0.5) + 5.0);
    float ripple3 = noise(vUv * 22.0 + t * vec2(0.2, -0.4) + 11.0);
    
    // EMISSION: Bright bioluminescent deep ocean colors for clear visibility
    vec3 deepColor    = vec3(0.00, 0.08, 0.28);   // Deep cobalt blue emissive
    vec3 midColor     = vec3(0.00, 0.18, 0.55);   // Bright ocean blue emissive
    vec3 crestColor   = vec3(0.02, 0.38, 0.80);   // Bright cyan-blue wave crest
    vec3 shimmerColor = vec3(0.20, 0.80, 1.00);   // Pure cyan emissive shimmer

    float blend = smoothstep(-0.3, 0.5, vElevation + ripple1 * 0.4);
    vec3 baseColor = mix(deepColor, midColor, blend);
    baseColor = mix(baseColor, crestColor, smoothstep(0.3, 0.7, blend));

    // Strong specular shimmer on wave crests (emission glow)
    float shimmer = pow(max(0.0, ripple1 * 0.5 + ripple2 * 0.3 + ripple3 * 0.2), 2.0);
    baseColor += shimmerColor * shimmer * 1.2;

    // Bright bioluminescent caustic glow patterns
    float caustic = abs(noise(vUv * 6.0 + t * 0.6)) * abs(noise(vUv * 10.0 - t * 0.4));
    baseColor += vec3(0.00, 0.50, 1.00) * caustic * 2.5;

    // Pulsing emissive foam on wave tops
    float foam = smoothstep(0.35, 0.55, vElevation) * (ripple1 * 0.5 + 0.5);
    baseColor += vec3(0.30, 0.80, 1.00) * foam * 1.8;

    // Edge vignette to blend into the void
    float vignette = 1.0 - smoothstep(0.25, 0.75, length(vUv - 0.5) * 1.8);
    baseColor *= vignette;

    // Fade in with scroll progress
    float alpha = uProgress * vignette;
    
    gl_FragColor = vec4(baseColor, alpha * 0.98);
  }
`;


export default function WaterShader({ progressRef }) {
  const meshRef = useRef();

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
  }), []);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    uniforms.uTime.value = time;

    if (progressRef && meshRef.current) {
      const p = progressRef.current;

      // Water fades in as background turns fully black (p = 5.8 -> 6.6)
      const progress = Math.min(Math.max((p - 5.8) / 0.8, 0), 1.0);
      uniforms.uProgress.value = progress;

      meshRef.current.visible = progress > 0.01;

      // Gentle slow camera drift over the water surface
      if (progress > 0) {
        const drift = progress * 0.5;
        meshRef.current.position.y = -2.5 + Math.sin(time * 0.2) * 0.15;
        meshRef.current.rotation.z = Math.sin(time * 0.08) * 0.015;
      }
    }
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2.5, 0, 0]}
      position={[0, -2.5, -8]}
      visible={false}
    >
      {/* High-resolution grid for smooth wave displacement */}
      <planeGeometry args={[32, 32, 256, 256]} />
      <shaderMaterial
        vertexShader={waterVert}
        fragmentShader={waterFrag}
        uniforms={uniforms}
        transparent={true}
        side={THREE.DoubleSide}
        blending={THREE.NormalBlending}
        depthWrite={false}
      />
    </mesh>
  );
}
