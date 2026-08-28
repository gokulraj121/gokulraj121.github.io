"use client";

import { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import * as THREE from "three";
import QuantumMatrix from "./QuantumMatrix";
import Monolith from "./Monolith";

function PortalZoomScene({ progressRef }) {
  const groupRef = useRef();
  const targetCamPos = useRef(new THREE.Vector3(0, 0, 8));
  const targetCamRot = useRef(new THREE.Euler(0, 0, 0));

  useFrame((state) => {
    if (progressRef) {
      const scrollProgress = progressRef.current;
      const time = state.clock.elapsedTime;

      // Phase 1: Initial Opening Portal Zoom (0.35 -> 1.0)
      if (scrollProgress <= 1.0) {
        const portalProgress = THREE.MathUtils.clamp(
          (scrollProgress - 0.35) / (1.0 - 0.35),
          0.0,
          1.0
        );
        const targetScale = THREE.MathUtils.lerp(0.9, 5.8, portalProgress);
        const targetCamZ = THREE.MathUtils.lerp(8.0, -32.0, portalProgress);
        
        targetCamPos.current.set(0, 0, targetCamZ);
        targetCamRot.current.set(0, 0, 0);

        if (groupRef.current) {
          groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
          groupRef.current.rotation.z = time * 0.05 + portalProgress * 2.0;
          const portalFade = 1.0 - THREE.MathUtils.smoothstep(0.6, 0.95, portalProgress);
          groupRef.current.visible = portalFade > 0.01;
        }
      } 
      // Phase 2: Dynamic WebGL Camera Choreography while book is open (1.0 -> 5.0)
      else {
        if (groupRef.current) groupRef.current.visible = false;

        const deckP = scrollProgress; // Range 1.0 to 5.0
        const pointer = state.pointer; // Real-time mouse coordinates [-1 to 1]
        const mouseX = pointer.x * 1.8;
        const mouseY = pointer.y * 1.4;
        const mouseRX = -pointer.y * 0.12;
        const mouseRY = pointer.x * 0.12;

        if (deckP < 1.8) {
          // Stage 01 (Overview): Cinematic Low Angle + Mouse Response
          targetCamPos.current.set(mouseX + Math.sin(time * 0.5) * 0.8, 1.5 + mouseY + Math.cos(time * 0.3) * 0.3, -26);
          targetCamRot.current.set(-0.12 + mouseRX, Math.sin(time * 0.2) * 0.05 + mouseRY, 0);
        } else if (deckP < 2.8) {
          // Stage 02 (Services): Dynamic Side Profile Angle + Mouse Response
          targetCamPos.current.set(-6 + mouseX + Math.cos(time * 0.4) * 0.5, -0.5 + mouseY + Math.sin(time * 0.4) * 0.3, -28);
          targetCamRot.current.set(0.1 + mouseRX, 0.35 + mouseRY, -0.05);
        } else if (deckP < 3.8) {
          // Stage 03 (Process): Dynamic High Diagonal Angle + Mouse Response
          targetCamPos.current.set(6 + mouseX + Math.sin(time * 0.4) * 0.5, 2.5 + mouseY + Math.cos(time * 0.4) * 0.3, -26);
          targetCamRot.current.set(-0.2 + mouseRX, -0.4 + mouseRY, 0.05);
        } else if (deckP < 4.5) {
          // Stage 04 (Privacy): Dramatic Zoom Focus + Mouse Response
          targetCamPos.current.set(mouseX + Math.sin(time * 0.6) * 0.4, mouseY + Math.cos(time * 0.6) * 0.3, -20);
          targetCamRot.current.set(mouseRX, mouseRY, Math.sin(time * 0.3) * 0.04);
        } else {
          // Stage 05 (Contact & Finale): Frontal Magnetic View + Mouse Response
          targetCamPos.current.set(mouseX + Math.sin(time * 0.8) * 0.5, mouseY + Math.cos(time * 0.8) * 0.4, -22);
          targetCamRot.current.set(mouseRX, mouseRY, 0);
        }
      }

      // Lerp camera position and rotation smoothly
      state.camera.position.lerp(targetCamPos.current, 0.06);
      state.camera.rotation.x = THREE.MathUtils.lerp(state.camera.rotation.x, targetCamRot.current.x, 0.06);
      state.camera.rotation.y = THREE.MathUtils.lerp(state.camera.rotation.y, targetCamRot.current.y, 0.06);
      state.camera.rotation.z = THREE.MathUtils.lerp(state.camera.rotation.z, targetCamRot.current.z, 0.06);
    }
  });

  return (
    <>
      <group ref={groupRef}>
        <QuantumMatrix />
      </group>

      {/* Ambient & Directional Lights */}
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

