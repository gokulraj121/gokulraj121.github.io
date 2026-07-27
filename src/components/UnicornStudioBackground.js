"use client";

import UnicornScene from "unicornstudio-react/next";

export default function UnicornStudioBackground() {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 0,
        overflow: "hidden",
      }}
    >
      <UnicornScene
        projectId="y62ezek0muAVKawDYC3Z"
        width="100%"
        height="100%"
        scale={1}
        dpi={1.5}
        fps={60}
        lazyLoad={false}
        production={true}
      />
    </div>
  );
}
