import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

type AgentMode = 'idle' | 'thinking' | 'speaking';

type KnowledgeItem = {
  keywords: string[];
  reply: string;
  sectionId?: string;
};

const KNOWLEDGE: KnowledgeItem[] = [
  {
    keywords: ['about', 'who', 'gokul', 'vgr', 'name', 'bio', 'intro'],
    reply:
      "I'm Gokul Raj V, known as vgr — a UI and UX designer with over two years of freelance experience crafting intuitive interfaces, scalable design systems, and 3D motion.",
    sectionId: 'about-details',
  },
  {
    keywords: ['tool', 'figma', 'flutterflow', 'framer', 'blender', 'stack', 'software'],
    reply:
      'My primary design stack is Figma for design systems and prototypes, FlutterFlow for visual app builds, Framer for interactive motion web, and Blender for 3D spatial craft.',
    sectionId: 'tools',
  },
  {
    keywords: ['work', 'project', 'case', 'portfolio', 'finflow', 'aura', 'kinetix', 'nomadly'],
    reply:
      'Featured projects include FinFlow Banking with 38 percent higher onboarding, Aura Cloud UI, Kinetix 3D Store, and Nomadly Planner.',
    sectionId: 'work',
  },
  {
    keywords: ['edu', 'education', 'degree', 'mba', 'bsc', 'college', 'university'],
    reply:
      'I hold an MBA in Systems and Operations from Sathyabama University, Chennai, and a B.Sc. in Computer Technology from Hindusthan College, Coimbatore.',
    sectionId: 'about-details',
  },
  {
    keywords: ['hire', 'job', 'freelance', 'company', 'role', 'available', 'availability'],
    reply:
      'I am available for both freelance UI and UX sprints and full-time Product or UI UX Designer roles.',
    sectionId: 'hire',
  },
  {
    keywords: ['contact', 'email', 'gmail', 'github', 'linkedin', 'discord', 'reach'],
    reply:
      'You can reach me on Gmail, GitHub, LinkedIn, Discord, Figma, or Behance in the Contact section.',
    sectionId: 'contact',
  },
];

function matchReply(query: string): KnowledgeItem {
  const q = query.toLowerCase();
  for (const item of KNOWLEDGE) {
    if (item.keywords.some((k) => q.includes(k))) {
      return item;
    }
  }
  return KNOWLEDGE[0];
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSpeech;
  uniform float uThink;
  uniform vec2 uLeader;
  uniform float uPixelRatio;

  attribute vec3 aSeed;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float t = uTime * (0.55 + aSeed.x * 0.45);
    float theta = aSeed.y * 6.2831853 + t * (0.35 + aSeed.x * 0.4);
    float phi = aSeed.z * 3.1415926;

    // 1. Free-roaming organic rounded black cloud
    float baseR = mix(0.04, 0.02, uThink) + pow(aSeed.x, 1.4) * 0.19;
    float organicWarp =
      sin(theta * 3.0 + t * 1.4) * 0.032 +
      cos(theta * 5.0 - t * 1.1 + phi) * 0.02 +
      sin(phi * 4.0 + t * 0.9) * 0.018;
    float r = baseR + organicWarp;

    vec3 cloudPos;
    cloudPos.x = uLeader.x + cos(theta) * sin(phi) * r;
    cloudPos.y = uLeader.y + sin(theta) * sin(phi) * r;
    cloudPos.z = cos(phi) * (r * 0.65);

    // 2. Compact Audio Visualizer Spectrum Formation (morphs smoothly when uSpeech > 0)
    float bandCount = 22.0;
    float bandIdx = floor(aSeed.y * bandCount);
    float bandNorm = (bandIdx / (bandCount - 1.0)) * 2.0 - 1.0;
    float energy =
      abs(sin(bandIdx * 0.72 + uTime * 9.5)) * 0.55 +
      abs(cos(bandIdx * 1.35 - uTime * 14.0)) * 0.35 +
      abs(sin(bandIdx * 2.1 + uTime * 6.2)) * 0.2;
    float envelope = 1.0 - pow(abs(bandNorm), 1.65) * 0.72;
    float barHeight = (0.018 + energy * 0.13 * envelope);

    vec3 vizPos;
    vizPos.x = uLeader.x + bandNorm * 0.24 + (aSeed.x - 0.5) * 0.012;
    vizPos.y = uLeader.y + (aSeed.z * 2.0 - 1.0) * (barHeight * 0.7);
    vizPos.z = (aSeed.x - 0.5) * 0.05;

    float morph = smoothstep(0.0, 0.85, uSpeech);
    vec3 finalPos = mix(cloudPos, vizPos, morph);

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = (5.0 + aSeed.z * 6.0 + morph * 2.2) * uPixelRatio;
    gl_PointSize = baseSize * (1.0 / max(0.45, -mvPosition.z));

    vColor = aColor;
    vAlpha = (0.76 + 0.2 * sin(t * 2.0 + aSeed.z * 3.14)) * (1.0 - aSeed.x * 0.22);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.18, d);
    gl_FragColor = vec4(vColor, glow * clamp(vAlpha, 0.0, 1.0));
  }
`;

function GpuSwarmCanvas({ mode }: { mode: AgentMode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<AgentMode>(mode);
  modeRef.current = mode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      20
    );
    camera.position.z = 2.6;

    const count = 2600;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#09090b'),
      new THREE.Color('#111114'),
      new THREE.Color('#18181d'),
      new THREE.Color('#202026'),
      new THREE.Color('#050507'),
    ];

    for (let i = 0; i < count; i++) {
      seeds[i * 3] = Math.random();
      seeds[i * 3 + 1] = Math.random();
      seeds[i * 3 + 2] = Math.random();
      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const uniforms = {
      uTime: { value: 0 },
      uSpeech: { value: 0 },
      uThink: { value: 0 },
      uLeader: { value: new THREE.Vector2(0, -0.14) },
      uPixelRatio: { value: dpr },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const targetLeader = new THREE.Vector2(0, -0.14);

    const onResize = () => {
      const nextDpr = Math.min(2, window.devicePixelRatio || 1);
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      uniforms.uPixelRatio.value = nextDpr;
    };

    window.addEventListener('resize', onResize);

    let raf = 0;
    const start = performance.now();

    const animate = (now: number) => {
      const t = (now - start) * 0.001;
      uniforms.uTime.value = t;

      const wanderX = (Math.sin(t * 0.42) * 0.7 + Math.sin(t * 0.21 + 1.1) * 0.3) * 0.28;
      const wanderY = -0.16 + (Math.cos(t * 0.33) * 0.7 + Math.sin(t * 0.16 + 0.7) * 0.3) * 0.12;
      targetLeader.set(wanderX, wanderY);

      uniforms.uLeader.value.lerp(targetLeader, 0.045);

      const m = modeRef.current;
      const targetSpeech = m === 'speaking' ? 1.0 : 0.0;
      const targetThink = m === 'thinking' ? 1.0 : 0.0;

      uniforms.uSpeech.value += (targetSpeech - uniforms.uSpeech.value) * 0.09;
      uniforms.uThink.value += (targetThink - uniforms.uThink.value) * 0.1;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="gpu-swarm-canvas" aria-hidden="true" />;
}

type SpeechRecLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function SwarmAgent({
  open,
  voiceEnabled,
  onOpenChange,
}: {
  open: boolean;
  voiceEnabled: boolean;
  onOpenChange: (next: boolean) => void;
}) {
  const [mode, setMode] = useState<AgentMode>('idle');
  const timersRef = useRef<number[]>([]);
  const voiceRef = useRef(voiceEnabled);
  voiceRef.current = voiceEnabled;

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const speak = (item: KnowledgeItem) => {
    clearTimers();
    window.speechSynthesis?.cancel();

    setMode('thinking');
    const thinkTimer = window.setTimeout(() => {
      setMode('speaking');

      if (item.sectionId) {
        document.getElementById(item.sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }

      if (voiceRef.current && 'speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(item.reply);
        utter.rate = 1.02;
        utter.onend = () => setMode('idle');
        utter.onerror = () => setMode('idle');
        window.speechSynthesis.speak(utter);
      } else {
        const duration = Math.max(2200, item.reply.split(' ').length * 240);
        const endTimer = window.setTimeout(() => setMode('idle'), duration);
        timersRef.current.push(endTimer);
      }
    }, 320);

    timersRef.current.push(thinkTimer);
  };

  // Auto-greet once when AI is turned ON
  useEffect(() => {
    if (!open) {
      clearTimers();
      window.speechSynthesis?.cancel();
      setMode('idle');
      return;
    }

    speak({
      keywords: [],
      reply:
        "Hi, I'm vgr.'s AI assistant. Ask me anything about Gokul Raj's UI UX work, tools, or hiring.",
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimers();
      window.speechSynthesis?.cancel();
    };
  }, [open]);

  // Cancel active speech immediately if Voice is turned OFF from header
  useEffect(() => {
    if (!voiceEnabled) {
      window.speechSynthesis?.cancel();
    }
  }, [voiceEnabled]);

  // Optional hands-free voice listening when AI + Voice are ON
  useEffect(() => {
    if (!open || !voiceEnabled) return;
    const SpeechRecCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecLike; webkitSpeechRecognition?: new () => SpeechRecLike })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecLike })
        .webkitSpeechRecognition;
    if (!SpeechRecCtor) return;

    let rec: SpeechRecLike | null = null;
    try {
      rec = new SpeechRecCtor();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';
      rec.onresult = (event) => {
        const last = event.results[event.results.length - 1];
        const transcript = last?.[0]?.transcript?.trim();
        if (transcript) {
          speak(matchReply(transcript));
        }
      };
      rec.onerror = () => {};
      rec.start();
    } catch {
      rec = null;
    }

    return () => {
      try {
        rec?.stop();
      } catch {
        // ignore
      }
    };
  }, [open, voiceEnabled]);

  if (!open) return null;

  return (
    <div
      className={`gpu-swarm-overlay gpu-swarm-${mode}`}
      aria-label="vgr GPU Particle Swarm AI"
    >
      <GpuSwarmCanvas mode={mode} />
    </div>
  );
}
