"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vert = `
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  attribute float aGlowType;
  varying float vGlowType;

  void main() {
    vGlowType = aGlowType;
    vNormal = normalize(normalMatrix * mat3(instanceMatrix) * normal);
    
    vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const frag = `
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vGlowType;

  // FBM noise for marbled metallic surface texture
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    float a = hash(i), b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
    vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i=0; i<4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
    return v;
  }

  void main() {
    // ── Base Metal ──
    // Dark, metallic blue base
    vec3 baseCol = vec3(0.02, 0.05, 0.15);
    
    // Add swirling marble texture to the metal blocks
    float n = fbm(vWorldPos.xz * 2.0 + vWorldPos.y * 1.5);
    baseCol = mix(baseCol, vec3(0.1, 0.35, 0.65), n * 0.7);

    vec3 N = normalize(vNormal);
    
    // Approximate camera position from view matrix (or we can just use 0,0, cameraZ)
    // For a tunnel, camera is usually around x=0, y=0. We'll use a fake view vector.
    vec3 V = normalize(vec3(0.0, 0.0, vWorldPos.z) - vWorldPos); 
    
    // Fake tunnel light coming from the center of the tunnel
    vec3 lightDir = normalize(vec3(0.0, 0.0, -1.0) - vWorldPos * 0.1);
    float diff = max(dot(N, lightDir), 0.0);
    
    // Glossy metallic specular
    vec3 halfVec = normalize(lightDir + V);
    float spec = pow(max(dot(N, halfVec), 0.0), 32.0);
    
    vec3 finalCol = baseCol * (diff * 0.6 + 0.3);
    finalCol += vec3(0.6, 0.9, 1.0) * spec * 2.5;

    // ── Glowing Accents ──
    // vGlowType: 0 = Metal, 1 = Neon Orange, 2 = Cyan
    if (vGlowType > 0.5) {
      if (vGlowType < 1.5) {
        // Orange Glow with striped texture
        finalCol = vec3(1.0, 0.4, 0.0) * 2.5;
        float stripes = step(0.5, fract(vWorldPos.z * 6.0));
        finalCol *= (0.6 + 0.4 * stripes);
      } else {
        // Cyan Glow
        finalCol = vec3(0.2, 0.8, 1.0) * 2.5;
      }
    }

    // Add deep space depth fog so the tunnel fades into the distance cleanly
    float depth = clamp((-vWorldPos.z - 5.0) / 45.0, 0.0, 1.0);
    finalCol = mix(finalCol, vec3(0.02, 0.02, 0.03), depth);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

export default function CyberTunnel() {
  const meshRef = useRef();

  const numInstances = 1800; // Large number of segmented blocks
  const radius = 6.5; // Radius of the tunnel
  const tunnelLength = 65.0; // How deep the tunnel goes

  const { matrices, glowTypes } = useMemo(() => {
    const matArray = new Float32Array(numInstances * 16);
    const glows = new Float32Array(numInstances);
    
    const dummy = new THREE.Object3D();
    
    for (let i = 0; i < numInstances; i++) {
      // Cylindrical coordinates
      const angle = Math.random() * Math.PI * 2;
      // Distribute from slightly behind camera to deep down the tunnel
      const z = -Math.random() * tunnelLength + 10.0; 
      
      // Step the coordinates to create distinct, chunky rings (cyber segmented look)
      const segmentedZ = Math.floor(z / 2.0) * 2.0;
      const segmentedAngle = Math.floor(angle / (Math.PI / 12)) * (Math.PI / 12);
      
      // Some blocks protrude more than others
      const r = radius + (Math.random() > 0.7 ? (Math.random() * 1.5 - 0.5) : 0);
      
      dummy.position.set(Math.cos(segmentedAngle) * r, Math.sin(segmentedAngle) * r, segmentedZ);
      
      // Orient the box to face the center of the tunnel
      dummy.lookAt(0, 0, segmentedZ);
      
      // Randomly scale the blocks to make them look like complex tech chunks
      // They are wide along the curve (x), thin in depth (y facing center), long along tunnel (z)
      const width = 1.0 + Math.random() * 3.0;
      const height = 0.1 + Math.random() * 0.3; 
      const depth = 0.5 + Math.random() * 2.5;
      
      dummy.scale.set(width, height, depth);
      dummy.updateMatrix();
      
      dummy.matrix.toArray(matArray, i * 16);
      
      // Assign material type
      const rand = Math.random();
      if (rand > 0.95) glows[i] = 1.0; // 5% Neon Orange Light
      else if (rand > 0.90) glows[i] = 2.0; // 5% Bright Cyan Light
      else glows[i] = 0.0; // 90% Metallic Blue Base
    }
    
    return { matrices: matArray, glowTypes: glows };
  }, []);

  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    side: THREE.FrontSide
  }), []);

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.instanceMatrix.needsUpdate = true;
      meshRef.current.geometry.setAttribute('aGlowType', new THREE.InstancedBufferAttribute(glowTypes, 1));
    }
  }, [glowTypes]);

  return (
    <instancedMesh ref={meshRef} args={[null, null, numInstances]}>
      {/* A simple box stretched via instance matrices acts as the building block */}
      <boxGeometry args={[1, 1, 1]} />
      <primitive object={mat} attach="material" />
    </instancedMesh>
  );
}
