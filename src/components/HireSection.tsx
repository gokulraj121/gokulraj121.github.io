import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type HireTrack = 'freelance' | 'fulltime';

export function HireSection() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [track, setTrack] = useState<HireTrack>('freelance');

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hr-title-left',
        { x: -40, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.hr-header',
            start: 'top 84%',
            end: 'top 44%',
            scrub: 0.7,
          },
        }
      );

      gsap.fromTo(
        '.hr-title-right',
        { x: 40, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.hr-header',
            start: 'top 82%',
            end: 'top 40%',
            scrub: 0.7,
          },
        }
      );

      gsap.from('.hr-reveal', {
        y: 34,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.hr-simple-body',
          start: 'top 82%',
          toggleActions: 'play none none reverse',
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="hr-wrap">
      <div className="hr-bg" aria-hidden="true">
        <div className="hr-bg-glow" />
      </div>

      {/* Editorial Header */}
      <div className="hr-header">
        <div className="hr-status-row">
          <span className="hr-eyebrow">Hire Me · 04</span>
          <span className="hr-live-pill">
            <span className="hr-live-dot" aria-hidden="true" />
            Available for Freelance &amp; Full-Time Roles
          </span>
        </div>

        <h2 className="hr-display">
          <span className="hr-title-left">Let&apos;s build what</span>
          <span className="hr-title-right">ships next.</span>
        </h2>
      </div>

      {/* Dual-Track Switcher */}
      <div className="hr-track-switch" role="tablist" aria-label="Hiring mode">
        <button
          type="button"
          role="tab"
          aria-selected={track === 'freelance'}
          className={`hr-track-btn${track === 'freelance' ? ' is-active' : ''}`}
          onClick={() => setTrack('freelance')}
        >
          Freelance &amp; Contract
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={track === 'fulltime'}
          className={`hr-track-btn${track === 'fulltime' ? ' is-active' : ''}`}
          onClick={() => setTrack('fulltime')}
        >
          Company / Full-Time Job
        </button>
      </div>

      {/* Clean Value + Single Hire Me CTA Button */}
      <div className="hr-simple-body">
        <div className="hr-info hr-reveal">
          {track === 'freelance' ? (
            <>
              <span className="hr-kicker">For Startups &amp; Founders</span>
              <h3 className="hr-subhead">
                High-converting product UI, scalable Figma systems &amp; 3D motion craft.
              </h3>
              <p className="hr-copy">
                With <strong>2+ years of freelance UI/UX experience</strong>, I help teams turn
                complex ideas into intuitive interfaces — from research and wireframes to interactive
                Framer &amp; FlutterFlow builds.
              </p>

              <div className="hr-offer-list">
                <div className="hr-offer-item">
                  <span className="hr-offer-num">01</span>
                  <div>
                    <strong>Design Sprint (1–2 Weeks)</strong>
                    <p>Rapid UX flows, key screens &amp; interactive Figma prototype.</p>
                  </div>
                </div>
                <div className="hr-offer-item">
                  <span className="hr-offer-num">02</span>
                  <div>
                    <strong>End-to-End Product UI/UX</strong>
                    <p>Full product architecture, design system tokens &amp; dev handoff.</p>
                  </div>
                </div>
                <div className="hr-offer-item">
                  <span className="hr-offer-num">03</span>
                  <div>
                    <strong>FlutterFlow / Framer Launch</strong>
                    <p>Visual production builds with tactile motion &amp; 3D depth.</p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <span className="hr-kicker">For Product Teams &amp; Companies</span>
              <h3 className="hr-subhead">
                Systems-minded UI/UX designer ready to elevate your product velocity.
              </h3>
              <p className="hr-copy">
                Combining a <strong>B.Sc. in Computer Technology</strong> with an{' '}
                <strong>MBA in Systems &amp; Operations</strong>, I bridge design craft, technical
                feasibility, and cross-functional execution from day one.
              </p>

              <div className="hr-offer-list">
                <div className="hr-offer-item">
                  <span className="hr-offer-num">01</span>
                  <div>
                    <strong>Systems &amp; Dev Fluency</strong>
                    <p>Clean Figma variables, Auto Layout &amp; engineer-friendly specs.</p>
                  </div>
                </div>
                <div className="hr-offer-item">
                  <span className="hr-offer-num">02</span>
                  <div>
                    <strong>Research-Backed Decisions</strong>
                    <p>Usability testing, user flows &amp; measurable conversion lifts.</p>
                  </div>
                </div>
                <div className="hr-offer-item">
                  <span className="hr-offer-num">03</span>
                  <div>
                    <strong>Motion &amp; 3D Differentiation</strong>
                    <p>Framer, Blender basics &amp; interactive storytelling built in.</p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="hr-cta-col hr-reveal">
          <a href="#contact" className="hr-big-hire-btn">
            <span>Hire Me</span>
            <span className="hr-big-hire-arrow" aria-hidden="true">→</span>
          </a>
          <span className="hr-cta-sub">
            {track === 'freelance'
              ? 'Jump to Contact Wheel to start a project'
              : 'Jump to Contact Wheel to schedule an interview'}
          </span>
        </div>
      </div>
    </div>
  );
}
