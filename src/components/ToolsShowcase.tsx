import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type ToolSpec = {
  id: string;
  name: string;
  role: string;
  level: number;
  accent: string;
  highlights: string[];
  icon: ReactNode;
};

const TOOL_SPECS: ToolSpec[] = [
  {
    id: 'figma',
    name: 'Figma',
    role: 'Primary · Interface & Design Systems',
    level: 95,
    accent: '#A259FF',
    highlights: ['Design Tokens & Variables', 'Auto Layout Systems', 'Interactive Prototypes'],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M8.5 3h3.5v6H8.5a3 3 0 0 1 0-6Z" fill="#F24E1E" />
        <path d="M12 3h3.5a3 3 0 0 1 0 6H12V3Z" fill="#FF7262" />
        <path d="M12 12a3 3 0 1 1 6 0 3 3 0 0 1-6 0Z" fill="#1ABCFE" />
        <path d="M5.5 12a3 3 0 0 1 3-3H12v6H8.5a3 3 0 0 1-3-3Z" fill="#A259FF" />
        <path d="M5.5 18a3 3 0 0 1 3-3H12v3a3 3 0 1 1-6 0Z" fill="#0ACF83" />
      </svg>
    ),
  },
  {
    id: 'flutterflow',
    name: 'FlutterFlow',
    role: 'Visual App & Cross-Platform UI Builds',
    level: 88,
    accent: '#4B39EF',
    highlights: ['Responsive Mobile & Web UI', 'Component State & Flows', 'Clean Production Handoff'],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M13.6 3 5 11.6l2.7 2.7L19 3h-5.4Z" fill="#4B39EF" />
        <path d="M13.6 11.4 9 16l2.7 2.7 4.6-4.6 2.7-2.7h-5.4Z" fill="#39D2C0" />
        <path d="M11.7 18.7 14.3 21H19l-4.6-4.6-2.7 2.3Z" fill="#4B39EF" opacity="0.75" />
      </svg>
    ),
  },
  {
    id: 'framer',
    name: 'Framer',
    role: 'Interactive Motion & High-Craft Web',
    level: 86,
    accent: '#0099FF',
    highlights: ['Spring Micro-Interactions', 'Scroll Choreography', 'Live Published Sites'],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 3h14v6h-7L5 3Z" fill="currentColor" />
        <path d="M5 9h7l7 6H5V9Z" fill="currentColor" opacity="0.78" />
        <path d="M5 15h7v6l-7-6Z" fill="#0099FF" />
      </svg>
    ),
  },
  {
    id: 'blender',
    name: 'Blender',
    role: '3D Basics · Lighting & Spatial Depth',
    level: 72,
    accent: '#EA7600',
    highlights: ['3D Product Mockups', 'Glass & Studio Shaders', 'Motion Asset Renders'],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12.5 5.5 16 8H9.2l-3.7 3.2h5.1l-4.1 3.6c.8 2.4 3.1 4.2 5.9 4.2 3.4 0 6.1-2.6 6.1-5.8 0-1.9-1-3.6-2.4-4.7l-3.6-3Z"
          fill="#EA7600"
        />
        <circle cx="12.4" cy="13.2" r="2.2" fill="#265787" />
      </svg>
    ),
  },
];

const PIPELINE = [
  { step: '01', title: 'UX Research & Flows', desc: 'User interviews, journey mapping & friction audits.' },
  { step: '02', title: 'Wireframes & Systems', desc: 'Information architecture, tokens & reusable kits.' },
  { step: '03', title: 'Motion & 3D Depth', desc: 'Tactile micro-interactions, GSAP & spatial lighting.' },
  { step: '04', title: 'Usability & Handoff', desc: 'Testing with real users & developer-ready specs.' },
];

const CAPABILITIES = [
  'UI Design',
  'UX Research',
  'Wireframing',
  'Prototyping',
  'Interaction Design',
  'Visual Design',
  'Design Thinking',
  'Design Systems',
  'User Flows',
  'Usability Testing',
  'Systems & Ops Thinking',
];

export function ToolsShowcase() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string>('figma');

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // Scrubbed editorial title split
      gsap.fromTo(
        '.ts-title-left',
        { x: -42, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.ts-header',
            start: 'top 84%',
            end: 'top 42%',
            scrub: 0.7,
          },
        }
      );

      gsap.fromTo(
        '.ts-title-right',
        { x: 42, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.ts-header',
            start: 'top 82%',
            end: 'top 38%',
            scrub: 0.7,
          },
        }
      );

      // Staggered tool rows entrance
      gsap.from('.ts-tool-item', {
        y: 38,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.ts-tools-list',
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });

      // Proficiency meter fill on scroll
      gsap.utils.toArray<HTMLElement>('.ts-meter-fill').forEach((bar) => {
        const target = bar.dataset.level ?? '80';
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: Number(target) / 100,
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: bar,
              start: 'top 88%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });

      // Pipeline progress line scrub
      gsap.fromTo(
        '.ts-pipeline-line-fill',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.ts-pipeline',
            start: 'top 82%',
            end: 'top 42%',
            scrub: 0.6,
          },
        }
      );

      gsap.from('.ts-pipe-step', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.ts-pipeline',
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });

      // Capabilities wave reveal
      gsap.from('.ts-cap-item', {
        y: 20,
        opacity: 0,
        duration: 0.5,
        stagger: 0.045,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.ts-caps',
          start: 'top 84%',
          toggleActions: 'play none none reverse',
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="ts-wrap">
      <div className="ts-bg" aria-hidden="true">
        <div className="ts-bg-glow" />
        <div className="ts-bg-grid" />
      </div>

      {/* Editorial Header */}
      <div className="ts-header">
        <span className="ts-eyebrow">Tools &amp; Craft · 03</span>
        <h2 className="ts-display">
          <span className="ts-title-left">Precision tools.</span>
          <span className="ts-title-right">Built to ship.</span>
        </h2>
        <p className="ts-lead">
          Combining visual craft, rapid interactive prototyping, and systems-level thinking across
          every stage of the product lifecycle.
        </p>
      </div>

      {/* Scroll-animated Tool Stack with Orbit-style Icons & Scrubbed Proficiency */}
      <div className="ts-tools-list" role="list" aria-label="Design Tools">
        {TOOL_SPECS.map((tool) => {
          const isActive = activeId === tool.id;
          return (
            <div
              key={tool.id}
              role="listitem"
              className={`ts-tool-item${isActive ? ' is-active' : ''}`}
              onMouseEnter={() => setActiveId(tool.id)}
              onClick={() => setActiveId(tool.id)}
            >
              <div className="ts-tool-main">
                <span
                  className="ad-tool-orbit-icon ts-tool-icon"
                  style={{ '--tool-accent': tool.accent } as React.CSSProperties}
                  aria-hidden="true"
                >
                  {tool.icon}
                </span>
                <div className="ts-tool-copy">
                  <div className="ts-tool-head">
                    <span className="ts-tool-name">{tool.name}</span>
                    <span className="ts-tool-pct">{tool.level}%</span>
                  </div>
                  <span className="ts-tool-role">{tool.role}</span>
                  <div className="ts-meter-track" aria-hidden="true">
                    <div
                      className="ts-meter-fill"
                      data-level={tool.level}
                      style={{ '--tool-accent': tool.accent } as React.CSSProperties}
                    />
                  </div>
                </div>
              </div>

              <div className="ts-tool-tags">
                {tool.highlights.map((h) => (
                  <span key={h} className="ts-mini-tag">
                    {h}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* 4-Step Scroll-Scrubbed Workflow Pipeline */}
      <div className="ts-pipeline">
        <span className="ts-eyebrow">How Ideas Ship Cleanly</span>
        <div className="ts-pipeline-track" aria-hidden="true">
          <div className="ts-pipeline-line-fill" />
        </div>
        <div className="ts-pipeline-grid">
          {PIPELINE.map((item) => (
            <div key={item.step} className="ts-pipe-step">
              <span className="ts-pipe-num">{item.step}</span>
              <h3 className="ts-pipe-title">{item.title}</h3>
              <p className="ts-pipe-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Open Editorial Capabilities Matrix */}
      <div className="ts-caps">
        <span className="ts-eyebrow">Core Disciplines &amp; Process</span>
        <div className="ts-caps-flow">
          {CAPABILITIES.map((cap, idx) => (
            <span key={cap} className="ts-cap-item">
              <span className="ts-cap-dot" aria-hidden="true">
                {idx < 9 ? `0${idx + 1}` : idx + 1}
              </span>
              {cap}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
