"use client";

import React, { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler";
import styles from "./PointCloudFace.module.css";

const vertexShader = `
varying vec3 vPosition;

void main() {
  vPosition = position;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  
  // Closer points appear slightly larger, distant points smaller
  gl_PointSize = clamp(15.0 / -mvPosition.z, 1.0, 6.0);
  gl_Position = projectionMatrix * mvPosition;
}
`;

const fragmentShader = `
varying vec3 vPosition;

void main() {
  // Make points perfectly circular
  vec2 coord = gl_PointCoord - vec2(0.5);
  if (length(coord) > 0.5) discard;

  // Cool icy cyan color for the particles
  vec3 baseColor = vec3(0.4, 0.9, 1.0);
  
  // Slight depth fading for a 3D scan look
  float depthFade = smoothstep(-10.0, 10.0, vPosition.z);
  vec3 finalColor = mix(baseColor * 0.5, vec3(1.0, 1.0, 1.0), depthFade * 0.5);

  gl_FragColor = vec4(finalColor, 0.85);
}
`;

function PointCloud() {
  const pointsRef = useRef();
  const [geometryData, setGeometryData] = useState(null);

  useEffect(() => {
    // Load the 3D Face Object (head only, no body)
    const loader = new GLTFLoader();
    loader.load(
      "/models/face.glb",
      (gltf) => {
        let targetMesh = null;
        
        // Find the first mesh in the loaded GLB
        gltf.scene.traverse((child) => {
          if (child.isMesh && !targetMesh) {
            targetMesh = child;
          }
        });

        if (targetMesh) {
          // Normalize geometry scale and center it perfectly
          targetMesh.geometry.computeBoundingBox();
          const box = targetMesh.geometry.boundingBox;
          const center = new THREE.Vector3();
          box.getCenter(center);
          targetMesh.geometry.translate(-center.x, -center.y, -center.z);
          
          targetMesh.geometry.computeBoundingSphere();
          const radius = targetMesh.geometry.boundingSphere.radius;
          const scale = 5.0 / radius; // Fit within a radius of 5 units
          targetMesh.geometry.scale(scale, scale, scale);

          // Use MeshSurfaceSampler to pick exactly 50,000 points across the face surface
          const sampler = new MeshSurfaceSampler(targetMesh).build();
          
          const TARGET_PARTICLES = 50000;
          const positions = new Float32Array(TARGET_PARTICLES * 3);
          const tempPosition = new THREE.Vector3();
          
          for (let i = 0; i < TARGET_PARTICLES; i++) {
            let valid = false;
            // Rejection sampling: only accept points that are on the front "mask" of the face
            while (!valid) {
              sampler.sample(tempPosition);
              
              // Z > -0.5 cuts off the back half of the head (ears and back)
              // Y > -2.5 cuts off the neck/bottom portion
              if (tempPosition.z > -0.5 && tempPosition.y > -2.5) {
                valid = true;
              }
            }
            positions[i * 3] = tempPosition.x;
            positions[i * 3 + 1] = tempPosition.y;
            positions[i * 3 + 2] = tempPosition.z;
          }
          
          setGeometryData(positions);
        }
      },
      undefined,
      (err) => console.error("Failed to load face GLB:", err)
    );
  }, []);

  const uniforms = useMemo(() => ({}), []);

  if (!geometryData) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={50000}
          array={geometryData}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function PointCloudFace() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return (
    <section className={styles.container}>
      <div className={styles.canvasWrapper}>
        <React.Suspense fallback={<div className={styles.loading}>Loading Neural Mesh...</div>}>
          <Canvas camera={{ position: [0, 0, 15], fov: 45 }}>
            <ambientLight intensity={0.5} />
            <PointCloud />
            <OrbitControls 
              enableZoom={false} 
              enablePan={false} 
              autoRotate={false}
            />
          </Canvas>
        </React.Suspense>
      </div>
      <div className={styles.overlay}>
        <div className={styles.badge}>DRAFT</div>
        <h2 className={styles.title}>True 3D Point Cloud</h2>
        <p className={styles.subtitle}>50,000 Vertices sampled from an OBJ Face Model.</p>
      </div>
    </section>
  );
}
