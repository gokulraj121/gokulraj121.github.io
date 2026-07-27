"use client";

import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

function smoothstep(min, max, v) {
  const x = Math.max(0, Math.min(1, (v - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

export default function LightningModel({ progressRef }) {
  const group = useRef();
  const { scene } = useGLTF("/models/lightning.glb");

  // Fix the materials natively (No custom shaders to prevent WebGL breaking)
  useEffect(() => {
    scene.traverse((child) => {
      if (child.isPoints) {
        child.visible = false; // Hide box particles from GLB model
      } else if (child.material) {
        child.material = child.material.clone();
        child.material.transparent = true;
        
        // The rest are Triangles (the big center orbs)
        if (child.isMesh) {
          if (child.material.color) child.material.color.set("#000000");
          if (child.material.name === "material_0") {
            child.material.opacity = 0.8;
          } else {
            if (child.material.emissive) child.material.emissive.set("#000000");
          }
        }
      }
    });
  }, [scene]);

  useFrame((state) => {
    if (!progressRef || !group.current) return;
    const p = progressRef.current;
    
    // Fade in at exactly 5 scrolls
    const visibilityProgress = smoothstep(0.60, 0.75, p);
    group.current.visible = visibilityProgress > 0.01;
    
    // Fixed scale so it doesn't zoom
    group.current.scale.setScalar(0.005); 
    
    // Simulate energy pulsing from the center outward using JavaScript
    const time = state.clock.elapsedTime;
    
    scene.traverse((child) => {
      if (child.isPoints) {
        child.visible = false;
      } else if (child.material) {
        // Apply opacity fade-in
        child.material.opacity = visibilityProgress;
        if (child.isMesh) {
          if (child.material.color) child.material.color.set("#000000");
          if (child.material.emissive) child.material.emissive.set("#000000");
          child.material.emissiveIntensity = 0.0;
        }
      }
    });
  });

  return (
    // Centered at a medium distance
    <group ref={group} position={[0, -2, -60]} visible={false}>
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload("/models/lightning.glb");
