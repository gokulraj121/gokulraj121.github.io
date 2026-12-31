import { useLayoutEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SKILLS = [
  'UI Design',
  'UX Research',
  'Wireframing',
  'Prototyping',
  'Interaction Design',
  'Visual Design',
  'Design Thinking',
];

const PROCESS = [
  'Design Systems',
  'User Flows',
  'Usability Testing',
  'Systems & Ops Thinking',
];

type ToolEntry = {
  name: string;
  note: string;
  accent: string;
  icon: ReactNode;
};

const TOOLS: ToolEntry[] = [
  {
    name: 'Figma',
    note: 'Primary Interface & Systems',
    accent: '#A259FF',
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
    name: 'FlutterFlow',
    note: 'Visual App & UI Builds',
    accent: '#4B39EF',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M13.6 3 5 11.6l2.7 2.7L19 3h-5.4Z" fill="#4B39EF" />
        <path d="M13.6 11.4 9 16l2.7 2.7 4.6-4.6 2.7-2.7h-5.4Z" fill="#39D2C0" />
        <path d="M11.7 18.7 14.3 21H19l-4.6-4.6-2.7 2.3Z" fill="#4B39EF" opacity="0.75" />
      </svg>
    ),
  },
  {
    name: 'Framer',
    note: 'Interactive Motion & Web',
    accent: '#0099FF',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 3h14v6h-7L5 3Z" fill="currentColor" />
        <path d="M5 9h7l7 6H5V9Z" fill="currentColor" opacity="0.78" />
        <path d="M5 15h7v6l-7-6Z" fill="#0099FF" />
      </svg>
    ),
  },
  {
    name: 'Blender',
    note: '3D Basics & Spatial Craft',
    accent: '#EA7600',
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

export function AboutDetails() {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // Subtle ambient orbit rings rotation on scroll
      gsap.to('.ad-bg-ring--outer', {
        rotation: 28,
        y: -40,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      });

      gsap.to('.ad-bg-ring--inner', {
        rotation: -24,
        y: 35,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      });

      // Split headline horizontal drift on scroll
      gsap.fromTo(
        '.ad-line-left',
        { x: -48, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.ad-opening',
            start: 'top 80%',
            end: 'top 35%',
            scrub: 0.7,
          },
        }
      );

      gsap.fromTo(
        '.ad-line-right',
        { x: 48, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.ad-opening',
            start: 'top 78%',
            end: 'top 32%',
            scrub: 0.7,
          },
        }
      );

      // Generic editorial reveal items
      gsap.utils.toArray<HTMLElement>('.ad-reveal').forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        });
      });

      // Staggered Skills & Process typography
      gsap.from('.ad-skill-item', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.ad-craft-grid',
          start: 'top 78%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from('.ad-process-item', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.ad-process-col',
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });

      // Oversized tool names subtle opposing horizontal parallax on scroll
      gsap.utils.toArray<HTMLElement>('.ad-tool-row').forEach((row, idx) => {
        const dir = idx % 2 === 0 ? -1 : 1;
        gsap.fromTo(
          row,
          { x: dir * 36, opacity: 0.15 },
          {
            x: dir * -12,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: row,
              start: 'top 90%',
              end: 'top 42%',
              scrub: 0.6,
            },
          }
        );
      });

      // Education asymmetric reveal
      gsap.from('.ad-edu-entry', {
        y: 40,
        opacity: 0,
        duration: 0.9,
        stagger: 0.18,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.ad-education',
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="ad-wrap">
      {/* Subtle open editorial background design: dot matrix, ambient glow & orbital hairline rings */}
      <div className="ad-bg" aria-hidden="true">
        <div className="ad-bg-dots" />
        <div className="ad-bg-glow ad-bg-glow--one" />
        <div className="ad-bg-glow ad-bg-glow--two" />
        <div className="ad-bg-ring ad-bg-ring--outer" />
        <div className="ad-bg-ring ad-bg-ring--inner" />
      </div>

      {/* 01 · Opening Editorial Statement */}
      <div className="ad-opening">
        <span className="ad-eyebrow ad-reveal">01 — About Gokul Raj V · vgr.</span>

        <h2 className="ad-display" aria-label="Designing systems that think and move">
          <span className="ad-line ad-line-left">Designing systems</span>
          <span className="ad-line ad-line-right">that think &amp; move.</span>
        </h2>

        <div className="ad-intro-row ad-reveal">
          <p className="ad-intro-lead">
            I&apos;m <strong>Gokul Raj V</strong> (<em>vgr.</em>) — a freelance UI/UX designer with{' '}
            <strong>2+ years</strong> of experience crafting intuitive interfaces, scalable design
            systems, and 3D motion experiences.
          </p>
        </div>
      </div>

      {/* 02 · Experience Stat + Narrative (No Containers, Pure Positioning) */}
      <div className="ad-experience-band">
        <div className="ad-stat-block ad-reveal">
          <span className="ad-big-num">2+</span>
          <span className="ad-stat-caption">
            Years Freelance
            <br />
            UI / UX Craft
          </span>
        </div>

        <p className="ad-philosophy ad-reveal">
          Combining a background in <strong>Computer Technology</strong> with{' '}
          <strong>MBA Systems &amp; Operations</strong> thinking — I design products that balance
          human clarity, visual craft, and operational scale.
        </p>
      </div>

      {/* 03 · Skills & Process (Asymmetric Open Typography) */}
      <div className="ad-craft-grid">
        <div className="ad-skills-col">
          <span className="ad-eyebrow ad-reveal">02 — Core Skills</span>
          <ul className="ad-type-list" aria-label="Core UI/UX Skills">
            {SKILLS.map((skill, idx) => (
              <li key={skill} className="ad-skill-item">
                <span className="ad-index">0{idx + 1}</span>
                <span className="ad-item-title">{skill}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="ad-process-col">
          <span className="ad-eyebrow ad-reveal">03 — Process &amp; Mindset</span>
          <ul className="ad-type-list ad-type-list--large" aria-label="Design Process">
            {PROCESS.map((step) => (
              <li key={step} className="ad-process-item">
                <span className="ad-item-title">{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 04 · Design Tools (Full-width Staggered Typographic Parallax + Orbit-style Icons) */}
      <div className="ad-tools-band">
        <span className="ad-eyebrow ad-reveal">04 — Design Stack</span>
        <div className="ad-tools-flow" aria-label="Design Tools">
          {TOOLS.map((tool, idx) => (
            <div
              key={tool.name}
              className={`ad-tool-row ad-tool-row--${idx % 2 === 0 ? 'left' : 'right'}`}
            >
              <span
                className="ad-tool-orbit-icon"
                style={{ '--tool-accent': tool.accent } as React.CSSProperties}
                aria-hidden="true"
              >
                {tool.icon}
              </span>
              <span className="ad-tool-name">{tool.name}</span>
              <span className="ad-tool-note">{tool.note}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 05 · Education (Open Staggered Layout, Zero Borders) */}
      <div className="ad-education">
        <span className="ad-eyebrow ad-reveal">05 — Education</span>

        <div className="ad-edu-spread">
          <div className="ad-edu-entry ad-edu-entry--left">
            <span className="ad-edu-degree">MBA — Systems &amp; Operations</span>
            <span className="ad-edu-school">Sathyabama University, Chennai</span>
          </div>

          <div className="ad-edu-entry ad-edu-entry--right">
            <span className="ad-edu-degree">B.Sc. — Computer Technology</span>
            <span className="ad-edu-school">Hindusthan College of Arts &amp; Science, Coimbatore</span>
          </div>
        </div>
      </div>

      {/* 06 · Closing Signature */}
      <div className="ad-closing ad-reveal">
        <p className="ad-closing-line">
          Where computer technology meets systems thinking — and interfaces feel alive.
        </p>
      </div>
    </div>
  );
}
