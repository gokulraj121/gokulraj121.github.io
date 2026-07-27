"use client";

import { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import * as THREE from "three";
import QuantumMatrix from "./QuantumMatrix";
import Monolith from "./Monolith";

function PortalZoomScene({ progressRef }) {
  const groupRef = useRef();

  useFrame((state) => {
    if (progressRef) {
      const scrollProgress = progressRef.current;

      // Portal only starts animating AFTER text has gone (text fades 0→40%)
      // Remap: portal progress goes from 0→1 between scroll 0.35→1.0
      const portalProgress = THREE.MathUtils.clamp(
        (scrollProgress - 0.35) / (1.0 - 0.35),
        0.0,
        1.0
      );

      // 1. Portal (QuantumMatrix) scale zooms IN (0.9 -> 5.8)
      const targetScale = THREE.MathUtils.lerp(0.9, 5.8, portalProgress);
      
      // 2. Camera flies through the portal (Z: 8.0 -> -32.0), parks in front of monolith
      const targetCamZ = THREE.MathUtils.lerp(8.0, -32.0, portalProgress);
      state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCamZ, 0.1);

      if (groupRef.current) {
        // Apply scale so the portal ring engulfs the camera
        groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
        // Slow ambient rotation + scroll-driven rotation
        groupRef.current.rotation.z = state.clock.elapsedTime * 0.05 + portalProgress * 2.0;

        // Phase 2: As camera flies through, fade out portal group so it disappears cleanly (0.6 -> 0.95)
        const portalFade = 1.0 - THREE.MathUtils.smoothstep(0.6, 0.95, portalProgress);
        groupRef.current.visible = portalFade > 0.01;
      }
    }
  });

  return (
    <>
      <group ref={groupRef}>
        <QuantumMatrix />
      </group>
      
      {/* Ambient & Directional Lights for Monochromatic Black Portal on White */}
      <ambientLight intensity={1.5} />
      <directionalLight position={[10, 20, 15]} intensity={1.5} color="#000000" />
      
      {/* Drei Environment map */}
      <Environment preset="city" />

      {/* Procedural Active Theory / Lusion Style WebGL Environment */}
      <Monolith progressRef={progressRef} />
    </>
  );
}

export default function AwwwardsCarousel({ progressRef }) {
  return (
    <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", zIndex: 1, pointerEvents: "none" }}>
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }} gl={{ alpha: true }}>
        <Suspense fallback={null}>
          <PortalZoomScene progressRef={progressRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}

