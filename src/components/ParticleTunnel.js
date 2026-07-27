"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ── Shared vertex shader ──────────────────────────────────────────────────
const sharedVert = `
  varying vec2 vUv;
  void main() {
    vUv        = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// ── Outer fog wall fragment shader ───────────────────────────────────────
const outerFogFrag = `
  varying vec2  vUv;
  uniform float uTime;
  uniform float uProgress;

  /* ── 2D value noise ── */
  float hash(vec2 p) {
    p  = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i),           hash(i + vec2(1,0)), f.x),
               mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
  }

  /* ── Fractal Brownian Motion – 6 octaves, rotated for isotropy ── */
  float fbm(vec2 p) {
    float v = 0.0, a = 0.55;
    mat2  m = mat2(1.7, 1.3, -1.3, 1.7);          // slight rotation each octave
    for (int i = 0; i < 6; i++) { v += a * noise(p); p = m * p; a *= 0.48; }
    return v;
  }

  /* ── Depth-based color gradient cycling through the tunnel ── */
  vec3 fogColor(float t) {
    vec3 c0 = vec3(0.91, 0.47, 0.98);   // fuchsia
    vec3 c1 = vec3(0.44, 0.10, 0.95);   // deep violet
    vec3 c2 = vec3(0.05, 0.62, 0.92);   // sky blue
    vec3 c3 = vec3(0.02, 0.82, 0.88);   // teal
    vec3 c4 = vec3(0.85, 0.14, 0.60);   // hot pink

    float s = fract(t) * 5.0;
    float f = fract(s);
    int   i = int(floor(s));

    vec3 a, b;
    if      (i == 0) { a = c0; b = c1; }
    else if (i == 1) { a = c1; b = c2; }
    else if (i == 2) { a = c2; b = c3; }
    else if (i == 3) { a = c3; b = c4; }
    else             { a = c4; b = c0; }

    return mix(a, b, smoothstep(0.0, 1.0, f));
  }

  void main() {
    float u = vUv.x;   // angular coordinate (0..1 = full circumference)
    float v = vUv.y;   // depth coordinate   (0 = entrance, 1 = far end)

    /* Vortex swirl: add time to angular coord + spiral twist along depth */
    float angle = u + uTime * 0.06 + v * 3.0;

    /* Primary fog layer — large billowing cloud masses, co-rotating */
    vec2  p1   = vec2(angle * 2.1, v * 3.2 - uTime * 0.028);
    float fog1 = fbm(p1);

    /* Secondary layer — finer wispy tendrils, counter-rotating */
    vec2  p2   = vec2(-angle * 4.8 + 9.1, v * 6.5 + uTime * 0.055);
    float fog2 = fbm(p2) * 0.55;

    /* Blend layers */
    float fog   = fog1 * 0.65 + fog2 * 0.35;

    /* Cloud threshold: sharp-edged cloud bodies + soft ambient haze */
    float cloud = smoothstep(0.36, 0.60, fog);
    float haze  = fog * 0.32;
    float total = cloud * 0.82 + haze * 0.18;

    /* Color: depth gradient offset by noise for organic colour mixing */
    vec3  col   = fogColor(fract(v * 1.4 + fog1 * 0.22));

    /* Bright inner glow at dense cloud cores */
    float glow  = pow(cloud, 2.0) * 0.85;
    col = col + col * glow;

    /* Fades */
    float entranceFade = smoothstep(0.08, 0.32, uProgress);
    float depthFade    = 1.0 - smoothstep(0.87, 1.0, v);
    float nearFade     = smoothstep(0.0,  0.06, v);

    float alpha = total * 0.70 * entranceFade * depthFade * nearFade;

    gl_FragColor = vec4(col, alpha);
  }
`;

// ── Inner core luminescence fragment shader ───────────────────────────────
const innerGlowFrag = `
  varying vec2  vUv;
  uniform float uTime;
  uniform float uProgress;

  float hash(vec2 p) {
    p  = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i),           hash(i + vec2(1,0)), f.x),
               mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.50;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.2; a *= 0.50; }
    return v;
  }

  void main() {
    /* Inner core rotates slower — calm luminescent eye of the vortex */
    float u = vUv.x + uTime * 0.035 + vUv.y * 1.4;
    float v = vUv.y;

    float fog = fbm(vec2(u * 3.2, v * 5.0 - uTime * 0.022));
    fog = smoothstep(0.43, 0.62, fog) * 0.48;

    /* White-blue → lavender inner luminescence */
    vec3 col = mix(vec3(0.72, 0.86, 1.00), vec3(0.95, 0.62, 1.00), fog * 2.0);

    float entranceFade = smoothstep(0.08, 0.32, uProgress);
    float depthFade    = 1.0 - smoothstep(0.84, 1.0, v);
    float nearFade     = smoothstep(0.0,  0.06, v);

    float alpha = fog * 0.42 * entranceFade * depthFade * nearFade;

    gl_FragColor = vec4(col, alpha);
  }
`;

export default function ParticleTunnel({ progressRef }) {
  const outerRef = useRef();
  const innerRef = useRef();

  const { outerGeo, outerMat, innerGeo, innerMat } = useMemo(() => {
    /* Straight path along the negative Z axis, matching camera travel */
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0,   1.5),
      new THREE.Vector3(0, 0,  -45),
      new THREE.Vector3(0, 0, -105),
      new THREE.Vector3(0, 0, -165),
    ]);

    /* ── Outer fog tube: colorful swirling cloud walls ─────────────────── */
    const oGeo = new THREE.TubeGeometry(path, 320, 5.2, 72, false);
    const oMat = new THREE.ShaderMaterial({
      vertexShader:   sharedVert,
      fragmentShader: outerFogFrag,
      uniforms:       { uTime: { value: 0 }, uProgress: { value: 0 } },
      side:           THREE.BackSide,    // render inner surface only
      transparent:    true,
      depthWrite:     false,
      blending:       THREE.AdditiveBlending,
    });

    /* ── Inner glow tube: soft luminescent eye of the vortex ────────────── */
    const iGeo = new THREE.TubeGeometry(path, 220, 2.5, 48, false);
    const iMat = new THREE.ShaderMaterial({
      vertexShader:   sharedVert,
      fragmentShader: innerGlowFrag,
      uniforms:       { uTime: { value: 0 }, uProgress: { value: 0 } },
      side:           THREE.BackSide,
      transparent:    true,
      depthWrite:     false,
      blending:       THREE.AdditiveBlending,
    });

    return { outerGeo: oGeo, outerMat: oMat, innerGeo: iGeo, innerMat: iMat };
  }, []);

  useFrame((state) => {
    const t    = state.clock.elapsedTime;
    const prog = progressRef ? progressRef.current : 0;

    if (outerRef.current) {
      outerRef.current.material.uniforms.uTime.value     = t;
      outerRef.current.material.uniforms.uProgress.value = prog;
    }
    if (innerRef.current) {
      innerRef.current.material.uniforms.uTime.value     = t;
      innerRef.current.material.uniforms.uProgress.value = prog;
    }
  });

  return (
    <>
      {/* Outer thick fog walls — colorful vortex */}
      <mesh ref={outerRef} geometry={outerGeo} material={outerMat} />
      {/* Inner luminescent core — soft eye of the vortex */}
      <mesh ref={innerRef} geometry={innerGeo} material={innerMat} />
    </>
  );
}
