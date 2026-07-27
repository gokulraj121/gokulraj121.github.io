"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ── Perfect Neon Ring Shader ────────────────────────────────────────────────
const ringVert = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ringFrag = `
  varying vec2 vUv;

  void main() {
    // Map UVs from -1.0 to 1.0
    vec2 p = vUv * 2.0 - 1.0;
    float dist = length(p);
    
    // Sleek, refined portal ring
    float radius = 0.65;
    float d = abs(dist - radius);
    
    // Refined black ring profile with subtle falloff
    float core = smoothstep(0.03, 0.02, d);
    float glow = smoothstep(0.05, 0.03, d) * 0.4;
    
    vec3 col = vec3(0.0); // Pure pitch black
    
    // Cut out the inner void perfectly
    if (dist < 0.58) discard;

    gl_FragColor = vec4(col, core + glow);
  }
`;

// ── Orbiting Particles Shader ───────────────────────────────────────────────
const partVert = `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  varying vec3 vColor;
  uniform float uTime;
  
  void main() {
    vColor = aColor;
    vec3 p = position;
    
    float dist = length(p.xy);
    // Inner particles spin faster and opposite to outer particles
    float speed = (dist < 3.25) ? 1.5 : -0.8; 
    
    float angle = uTime * speed * 0.5;
    float c = cos(angle), s = sin(angle);
    float x = p.x * c - p.y * s;
    float y = p.x * s + p.y * c;
    p.x = x; p.y = y;
    
    // Gentle z-axis floating
    p.z += sin(uTime * 2.0 + aPhase) * 0.1;
    
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * (350.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const partFrag = `
  varying vec3 vColor;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = dot(p, p);
    if (r > 1.0) discard;
    
    // Soft black particle dot
    float alpha = smoothstep(1.0, 0.0, r);
    gl_FragColor = vec4(vColor, alpha * 0.9);
  }
`;

export default function QuantumMatrix() {
  const meshRef = useRef();
  const pointsRef = useRef();

  const uniforms = useMemo(() => ({
    uTime: { value: 0 }
  }), []);

  // Generate particles inside and outside the ring
  const { pos, col, sizes, phases } = useMemo(() => {
    const num = 1000;
    const p = new Float32Array(num * 3);
    const c = new Float32Array(num * 3);
    const s = new Float32Array(num);
    const ph = new Float32Array(num);
    
    for (let i = 0; i < num; i++) {
      const angle = Math.random() * Math.PI * 2;
      
      let r;
      if (Math.random() > 0.5) {
        // Inside (radius between 2.9 and 3.15)
        r = 2.92 + Math.random() * 0.23;
      } else {
        // Outside (radius between 3.35 and 4.2)
        r = 3.35 + Math.pow(Math.random(), 1.5) * 0.85;
      }
      
      const z = (Math.random() - 0.5) * 0.2;
      
      p[i*3] = Math.cos(angle) * r;
      p[i*3+1] = Math.sin(angle) * r;
      p[i*3+2] = z;
      
      // Pure pitch black particle colors
      c[i*3] = 0.0;
      c[i*3+1] = 0.0;
      c[i*3+2] = 0.0;
      
      s[i] = 0.04 + Math.random() * 0.08;
      ph[i] = Math.random() * Math.PI * 2;
    }
    return { pos: p, col: c, sizes: s, phases: ph };
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.material.uniforms.uTime.value = state.clock.elapsedTime;
    }
    if (pointsRef.current) {
      pointsRef.current.material.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <group position={[0, 0, -1.2]}>
      {/* Pure Pitch Black Neon Ring */}
      <mesh ref={meshRef} position={[0, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <shaderMaterial
          vertexShader={ringVert}
          fragmentShader={ringFrag}
          uniforms={uniforms}
          transparent={true}
          blending={THREE.NormalBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Orbiting Black Particles */}
      <points ref={pointsRef} position={[0, 0, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={pos.length / 3} array={pos} itemSize={3} />
          <bufferAttribute attach="attributes-aColor" count={col.length / 3} array={col} itemSize={3} />
          <bufferAttribute attach="attributes-aSize" count={sizes.length} array={sizes} itemSize={1} />
          <bufferAttribute attach="attributes-aPhase" count={phases.length} array={phases} itemSize={1} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={partVert}
          fragmentShader={partFrag}
          uniforms={uniforms}
          transparent={true}
          blending={THREE.NormalBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
