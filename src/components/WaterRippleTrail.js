"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// Maximum concurrent ripple rings
const MAX_RIPPLES = 8;

const rippleVertexShader = `
  varying vec2 vUv;
  varying float vDisplacement;
  
  uniform vec3 uRipples[8]; // x: normX, y: normY, z: age (0..1)
  uniform float uAspect;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float totalDisp = 0.0;

    // Calculate displacement from all active mouse ripples
    for (let i = 0; i < 8; i++) {
      vec3 rip = uRipples[i];
      if (rip.z < 1.0) { // If active
        // Correct aspect ratio for circular ripples
        vec2 diff = vec2((uv.x - rip.x) * uAspect, uv.y - rip.y);
        float dist = length(diff);
        
        // Expanding wave ring
        float waveRadius = rip.z * 1.8; // Expands over time
        float ring = sin((dist - waveRadius) * 35.0);
        
        // Attenuate width of ring and fade over age
        float dWave = dist - waveRadius;
        float falloff = exp(-(dWave * dWave) * 40.0) * (1.0 - rip.z);
        
        totalDisp += ring * falloff * 0.4;
      }
    }

    // Add gentle continuous ocean ambient wave
    totalDisp += sin(uv.x * 10.0 + uTime * 2.0) * cos(uv.y * 10.0 + uTime * 1.5) * 0.03;

    vDisplacement = totalDisp;
    pos.z += totalDisp * 1.5; // Physical 3D Z displacement

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const rippleFragmentShader = `
  varying vec2 vUv;
  varying float vDisplacement;
  uniform float uTime;

  void main() {
    // Oceanic palette
    vec3 deepWater = vec3(0.02, 0.03, 0.08); // Deep Navy
    vec3 shallowCyan = vec3(0.04, 0.72, 0.88); // Electric Cyan
    vec3 foamWhite = vec3(0.9, 0.98, 1.0); // Bright Water Crest

    // Map displacement to color and brightness
    float crest = smoothstep(0.05, 0.35, vDisplacement);
    float foam = smoothstep(0.25, 0.45, vDisplacement);

    vec3 waterColor = mix(deepWater, shallowCyan, crest);
    waterColor = mix(waterColor, foamWhite, foam * 0.8);

    // Fresnel-like opacity for glowing liquid surface
    float alpha = 0.25 + crest * 0.6;

    gl_FragColor = vec4(waterColor, alpha);
  }
`;

// ── Particle Mouse Trail ────────────────────────────────────────────────────
const trailVertexShader = `
  attribute float aAge;
  attribute float aSize;
  varying float vAge;
  
  void main() {
    vAge = aAge;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (1.0 - aAge) * (250.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const trailFragmentShader = `
  varying float vAge;
  
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    
    float alpha = (1.0 - dist * 2.0) * (1.0 - vAge);
    vec3 color = mix(vec3(0.3, 0.9, 1.0), vec3(0.8, 0.4, 1.0), vAge);
    
    gl_FragColor = vec4(color, alpha * 0.9);
  }
`;

export default function WaterRippleTrail() {
  const { viewport, size } = useThree();
  const planeRef = useRef();
  const trailRef = useRef();

  // Array of 8 ripples: [x, y, age]
  const ripples = useRef(
    Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector3(0.5, 0.5, 1.0))
  );
  const rippleIndex = useRef(0);
  const lastMousePos = useRef(new THREE.Vector2(-999, -999));

  // Particle Trail
  const TRAIL_COUNT = 150;
  const currentTrailIdx = useRef(0);

  const { positions, ages, sizes } = useMemo(() => {
    const pos = new Float32Array(TRAIL_COUNT * 3);
    const ag = new Float32Array(TRAIL_COUNT);
    const sz = new Float32Array(TRAIL_COUNT);

    for (let i = 0; i < TRAIL_COUNT; i++) {
      ag[i] = 1.0; // Aged / hidden initially
      sz[i] = 0.15 + Math.random() * 0.12;
    }
    return { positions: pos, ages: ag, sizes: sz };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAspect: { value: size.width / size.height },
      uRipples: {
        value: Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector3(0, 0, 1)),
      },
    }),
    [size]
  );

  useEffect(() => {
    const handleMouseMove = (e) => {
      const nx = e.clientX / window.innerWidth;
      const ny = 1.0 - e.clientY / window.innerHeight; // Invert Y for GLSL

      // Only trigger new ripple if mouse moved significantly
      const distMoved = Math.hypot(nx - lastMousePos.current.x, ny - lastMousePos.current.y);

      if (distMoved > 0.015) {
        lastMousePos.current.set(nx, ny);

        // Spawn expanding ripple origin
        const idx = rippleIndex.current;
        ripples.current[idx].set(nx, ny, 0.0); // Reset age to 0
        rippleIndex.current = (rippleIndex.current + 1) % MAX_RIPPLES;

        // Spawn particle in mouse trail
        const x3d = (nx - 0.5) * viewport.width;
        const y3d = (ny - 0.5) * viewport.height;

        if (trailRef.current) {
          const geo = trailRef.current.geometry;
          const posAttr = geo.attributes.position;
          const ageAttr = geo.attributes.aAge;

          const tIdx = currentTrailIdx.current;
          posAttr.setXYZ(tIdx, x3d, y3d, 1.2);
          ageAttr.setX(tIdx, 0.0); // Reset particle age

          posAttr.needsUpdate = true;
          ageAttr.needsUpdate = true;

          currentTrailIdx.current = (currentTrailIdx.current + 1) % TRAIL_COUNT;
        }
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [viewport]);

  useFrame((state, delta) => {
    // Update aspect ratio
    uniforms.uAspect.value = size.width / size.height;
    uniforms.uTime.value = state.clock.elapsedTime;

    // Age ripples
    for (let i = 0; i < MAX_RIPPLES; i++) {
      if (ripples.current[i].z < 1.0) {
        ripples.current[i].z += delta * 0.75; // Expansion speed
        if (ripples.current[i].z > 1.0) ripples.current[i].z = 1.0;
      }
    }

    // Sync uniform array
    if (planeRef.current) {
      planeRef.current.material.uniforms.uRipples.value = ripples.current;
    }

    // Age trail particles
    if (trailRef.current) {
      const geo = trailRef.current.geometry;
      const ageAttr = geo.attributes.aAge;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        let age = ageAttr.getX(i);
        if (age < 1.0) {
          ageAttr.setX(i, age + delta * 1.5);
        }
      }
      ageAttr.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* High-density Water Ripple Mesh spanning full viewport */}
      <mesh ref={planeRef} position={[0, 0, -3]}>
        <planeGeometry args={[viewport.width * 2.5, viewport.height * 2.5, 120, 120]} />
        <shaderMaterial
          vertexShader={rippleVertexShader}
          fragmentShader={rippleFragmentShader}
          uniforms={uniforms}
          transparent={true}
          depthWrite={false}
        />
      </mesh>

      {/* Glowing Liquid Droplet Mouse Trail */}
      <points ref={trailRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aAge" args={[ages, 1]} />
          <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={trailVertexShader}
          fragmentShader={trailFragmentShader}
          transparent={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
