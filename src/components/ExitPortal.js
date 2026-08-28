"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ── Dedicated Second Exit Portal Ring Shader ────────────────────────────────
const exitRingVert = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const exitRingFrag = `
  varying vec2 vUv;
  uniform float uTime;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float dist = length(p);
    
    // Dedicated second portal ring with pulsing obsidian event horizon
    float radius = 0.60 + sin(uTime * 3.0) * 0.02;
    float d = abs(dist - radius);
    
    float core = smoothstep(0.08, 0.01, d);
    float outerGlow = smoothstep(0.20, 0.05, d) * 0.8;
    
    if (dist < 0.45 || dist > 0.85) discard;

    gl_FragColor = vec4(0.0, 0.0, 0.0, (core + outerGlow));
  }
`;

// ── Inward Spiral Particles Shader for Second Exit Portal ────────────────────
const exitPartVert = `
  attribute float aSize;
  attribute float aSpeed;
  attribute float aRadius;
  attribute float aAngle;
  uniform float uTime;
  
  void main() {
    // Particles spiral inward toward the central singularity
    float t = uTime * aSpeed;
    float currentRadius = mod(aRadius - t * 1.5, 4.0);
    float currentAngle = aAngle + t * 2.0;
    
    vec3 p;
    p.x = cos(currentAngle) * currentRadius;
    p.y = sin(currentAngle) * currentRadius;
    p.z = sin(uTime * 3.0 + aAngle) * 0.3;
    
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * (500.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const exitPartFrag = `
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = dot(p, p);
    if (r > 1.0) discard;
    
    float alpha = smoothstep(1.0, 0.0, r);
    gl_FragColor = vec4(0.0, 0.0, 0.0, alpha);
  }
`;

export default function ExitPortal({ progressRef }) {
  const portalRef = useRef();
  const ringMatRef = useRef();
  const partMatRef = useRef();

  const uniforms = useMemo(() => ({
    uTime: { value: 0 }
  }), []);

  // 2,000 spiraling dark particles for the second exit portal
  const { sizes, speeds, radii, angles } = useMemo(() => {
    const num = 2000;
    const s = new Float32Array(num);
    const sp = new Float32Array(num);
    const r = new Float32Array(num);
    const a = new Float32Array(num);
    
    for (let i = 0; i < num; i++) {
      s[i] = 0.05 + Math.random() * 0.12;
      sp[i] = 0.4 + Math.random() * 0.8;
      r[i] = Math.random() * 4.0;
      a[i] = Math.random() * Math.PI * 2;
    }
    return { sizes: s, speeds: sp, radii: r, angles: a };
  }, []);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    if (ringMatRef.current) ringMatRef.current.uniforms.uTime.value = time;
    if (partMatRef.current) partMatRef.current.uniforms.uTime.value = time;

    if (progressRef && portalRef.current) {
      const p = progressRef.current;
      
      // Dedicated Exit Portal activation range (p >= 5.0)
      if (p >= 5.0) {
        portalRef.current.visible = true;
        const exitProgress = Math.min((p - 5.0) / 1.5, 1.0);
        
        // Scale up from center as camera flies in
        const scale = THREE.MathUtils.lerp(0.5, 7.5, exitProgress);
        const posZ = THREE.MathUtils.lerp(0, -35.0, exitProgress);
        
        portalRef.current.scale.set(scale, scale, scale);
        portalRef.current.position.z = posZ;
        portalRef.current.rotation.z = time * 0.15 + exitProgress * 5.0;
      } else {
        portalRef.current.visible = false;
      }
    }
  });

  return (
    <group ref={portalRef} position={[0, 0, 0]} visible={false}>
      {/* Black Hole Outer Ring */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <shaderMaterial
          ref={ringMatRef}
          vertexShader={exitRingVert}
          fragmentShader={exitRingFrag}
          uniforms={uniforms}
          transparent={true}
          blending={THREE.NormalBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 2,000 Spiraling Black Particles */}
      <points position={[0, 0, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={2000} array={new Float32Array(6000)} itemSize={3} />
          <bufferAttribute attach="attributes-aSize" count={2000} array={sizes} itemSize={1} />
          <bufferAttribute attach="attributes-aSpeed" count={2000} array={speeds} itemSize={1} />
          <bufferAttribute attach="attributes-aRadius" count={2000} array={radii} itemSize={1} />
          <bufferAttribute attach="attributes-aAngle" count={2000} array={angles} itemSize={1} />
        </bufferGeometry>
        <shaderMaterial
          ref={partMatRef}
          vertexShader={exitPartVert}
          fragmentShader={exitPartFrag}
          uniforms={uniforms}
          transparent={true}
          blending={THREE.NormalBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
