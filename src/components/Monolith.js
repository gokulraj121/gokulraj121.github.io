"use client";

import LightningModel from "./LightningModel";

// ── Monolith Container ────────────
export default function Monolith({ progressRef }) {
  return (
    <group>
      {/* 3D Lightning Model from GLB */}
      <LightningModel progressRef={progressRef} />
    </group>
  );
}
