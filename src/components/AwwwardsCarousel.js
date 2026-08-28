"use client";

import { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import * as THREE from "three";
import QuantumMatrix from "./QuantumMatrix";
import Monolith from "./Monolith";
import ExitPortal from "./ExitPortal";
import WaterShader from "./WaterShader";

// ── Emission Lights that illuminate the water surface ───────────────────────
function WaterLights({ progressRef }) {
  const light1Ref = useRef();
  const light2Ref = useRef();
  const light3Ref = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!progressRef) return;
    const p = progressRef.current;
    const intensity = Math.min(Math.max((p - 5.8) / 0.8, 0), 1.0);

    // Slowly orbiting blue-white key light above the ocean
    if (light1Ref.current) {
      light1Ref.current.intensity = intensity * 12.0;
      light1Ref.current.position.set(
        Math.sin(t * 0.3) * 6, 5, Math.cos(t * 0.3) * 4 - 8
      );
    }
    // Cyan fill light from side
    if (light2Ref.current) {
      light2Ref.current.intensity = intensity * 8.0;
      light2Ref.current.position.set(
        Math.cos(t * 0.2) * 8, 3, Math.sin(t * 0.2) * 5 - 8
      );
    }
    // Deep blue under-glow for caustic reflection depth
    if (light3Ref.current) {
      light3Ref.current.intensity = intensity * 6.0;
      light3Ref.current.position.set(0, -1, -8);
    }
  });

  return (
    <>
      <pointLight ref={light1Ref} color="#4ab8ff" intensity={0} distance={30} decay={1.5} />
      <pointLight ref={light2Ref} color="#00d4ff" intensity={0} distance={25} decay={1.5} />
      <pointLight ref={light3Ref} color="#0055ff" intensity={0} distance={20} decay={2.0} />
    </>
  );
}

function PortalZoomScene({ progressRef }) {
  const groupRef = useRef();
  const targetCamPos = useRef(new THREE.Vector3(0, 0, 8));
  const targetCamRot = useRef(new THREE.Euler(0, 0, 0));

  useFrame((state) => {
    if (progressRef) {
      const scrollProgress = progressRef.current;

      // Remap: portal progress goes from 0→1 between scroll 0.35→1.0
      const portalProgress = THREE.MathUtils.clamp(
        (scrollProgress - 0.35) / (1.0 - 0.35),
        0.0,
        1.0
      );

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
      // Phase 3: Exit Camera Zoom after book closes (p >= 5.0)
      else if (scrollProgress >= 5.0) {
        const exitProgress = THREE.MathUtils.clamp((scrollProgress - 5.0) / 1.5, 0.0, 1.0);
        const targetCamZ = THREE.MathUtils.lerp(8.0, -38.0, exitProgress);

        targetCamPos.current.set(0, 0, targetCamZ);
        targetCamRot.current.set(0, 0, exitProgress * 0.15);

        if (groupRef.current) groupRef.current.visible = false;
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
        } else if (deckP < 4.8) {
          // Stage 04 (Privacy): Dramatic Zoom Focus + Mouse Response
          targetCamPos.current.set(mouseX + Math.sin(time * 0.6) * 0.4, mouseY + Math.cos(time * 0.6) * 0.3, -20);
          targetCamRot.current.set(mouseRX, mouseRY, Math.sin(time * 0.3) * 0.04);
        } else {
          // Stage 05 (Contact): Frontal Magnetic View + Mouse Response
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
      
      {/* Brand-New Second Exit Portal Component (Triggers when book closes) */}
      <ExitPortal progressRef={progressRef} />

      {/* Dark Obsidian GLSL Water Shader — fades into the black void after the exit portal */}
      <WaterShader progressRef={progressRef} />

      {/* Emission Point Lights that illuminate the water surface */}
      <WaterLights progressRef={progressRef} />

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

