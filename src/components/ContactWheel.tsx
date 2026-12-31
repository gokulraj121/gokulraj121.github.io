import { useState, type ReactNode } from 'react';

type ContactChannel = {
  id: string;
  name: string;
  handle: string;
  actionLabel: string;
  href: string;
  copyText?: string;
  icon: ReactNode;
};

const CHANNELS: ContactChannel[] = [
  {
    id: 'gmail',
    name: 'Gmail',
    handle: 'rajgokul204@gmail.com',
    actionLabel: 'Email Me →',
    href: 'mailto:rajgokul204@gmail.com?subject=Project%20or%20Role%20Inquiry',
    copyText: 'rajgokul204@gmail.com',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    ),
  },
  {
    id: 'github',
    name: 'GitHub',
    handle: '@gokulraj121',
    actionLabel: 'View GitHub →',
    href: 'https://github.com/gokulraj121',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
      </svg>
    ),
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: 'linkedin.com/in/gokul-raj-3812b3319',
    actionLabel: 'Connect on LinkedIn →',
    href: 'https://www.linkedin.com/in/gokul-raj-3812b3319/',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    id: 'discord',
    name: 'Discord',
    handle: 'discord.gg/YRuMt9v5cr',
    actionLabel: 'Join Discord →',
    href: 'https://discord.gg/YRuMt9v5cr',
    copyText: 'https://discord.gg/YRuMt9v5cr',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 11.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm6 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" fill="currentColor" stroke="none" />
        <path d="M7.5 7.2A13 13 0 0 1 12 6.5c1.6 0 3.1.2 4.5.7 1.4 2.1 2.2 4.8 2 7.8a11 11 0 0 1-3.3 1.7l-.8-1.3m-4.8 0-.8 1.3A11 11 0 0 1 5.5 15c-.2-3 .6-5.7 2-7.8Z" />
        <path d="M8.5 15.2c1.1.4 2.3.6 3.5.6s2.4-.2 3.5-.6" />
      </svg>
    ),
  },
  {
    id: 'reddit',
    name: 'Reddit',
    handle: 'r/Buildora',
    actionLabel: 'Visit Reddit →',
    href: 'https://www.reddit.com/r/Buildora/',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="14" r="7" />
        <path d="M12 7l1.8-4 3.2.8" />
        <circle cx="18" cy="4.2" r="1.2" />
        <circle cx="9.2" cy="13.2" r="1" fill="currentColor" stroke="none" />
        <circle cx="14.8" cy="13.2" r="1" fill="currentColor" stroke="none" />
        <path d="M9.2 16.6c1.5 1.1 4.1 1.1 5.6 0" />
        <path d="M5.4 12.2a2.2 2.2 0 1 1 1.3-2.9" />
        <path d="M18.6 12.2a2.2 2.2 0 1 0-1.3-2.9" />
      </svg>
    ),
  },
  {
    id: 'edit',
    name: 'Quick Note',
    handle: 'Send a brief or feedback',
    actionLabel: 'Write via Email →',
    href: 'mailto:rajgokul204@gmail.com?subject=Design%20Brief%20for%20vgr.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    ),
  },
  {
    id: 'schedule',
    name: 'Book a Call',
    handle: '15-min Intro · Freelance or Role',
    actionLabel: 'Request Call →',
    href: 'mailto:rajgokul204@gmail.com?subject=15-min%20Intro%20Call%20with%20vgr.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    ),
  },
];

// Wave geometry: center crest at x=0, y=-44; alternating valleys (+44) and crests (-44)
const STEP_X = 136;
const WAVE_AMP = 44;

function buildWavePath(stepX: number, amp: number, yOffset = 0): string {
  // 8 half-periods from offset -3.5 to +3.5 across viewBox [-540..540]
  // Using cubic bezier approximation of cosine: control handle dx = stepX * 0.364
  const dx = stepX * 0.364;
  const points: { x: number; y: number }[] = [];
  for (let k = -4; k <= 4; k++) {
    const x = k * stepX;
    const y = (k % 2 === 0 ? -amp : amp) + yOffset;
    points.push({ x, y });
  }
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    d += ` C ${p0.x + dx} ${p0.y}, ${p1.x - dx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

const MAIN_WAVE_PATH = buildWavePath(STEP_X, WAVE_AMP, 0);
const ECHO_WAVE_PATH = buildWavePath(STEP_X, WAVE_AMP * 0.72, 12);

export function ContactWheel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const count = CHANNELS.length;
  const active = CHANNELS[activeIndex];

  const selectIndex = (index: number) => {
    const normalized = ((index % count) + count) % count;
    setActiveIndex(normalized);
    setCopied(false);
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="cw-wrap">
      <div className="cw-bg" aria-hidden="true">
        <div className="cw-bg-dots" />
        <div className="cw-bg-glow" />
        <div className="cw-bg-ring cw-bg-ring--1" />
        <div className="cw-bg-ring cw-bg-ring--2" />
      </div>
      <div className="cw-wave-stage">
        {/* Top Centered Header */}
        <div className="cw-header">
          <span className="cw-eyebrow">· CONTACT ·</span>
          <h2 className="cw-title">Every channel. One direct line.</h2>
          <p className="cw-sub">
            Ride the wave — pick any icon along the curve or step through to connect with Gokul Raj V.
          </p>
        </div>

        {/* Wave-Line Track: every curve crest & valley holds an icon; the middle one is selected */}
        <div
          className="cw-wave-track"
          role="region"
          aria-label="Contact channels wave carousel"
        >
          <svg
            className="cw-wave-svg"
            viewBox="-540 -100 1080 200"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="cw-wave-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
                <stop offset="18%" stopColor="currentColor" stopOpacity="0.22" />
                <stop offset="50%" stopColor="#ff4d29" stopOpacity="0.65" />
                <stop offset="82%" stopColor="currentColor" stopOpacity="0.22" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path className="cw-wave-echo" d={ECHO_WAVE_PATH} fill="none" />
            <path
              className="cw-wave-line"
              d={MAIN_WAVE_PATH}
              fill="none"
              stroke="url(#cw-wave-grad)"
            />
          </svg>

          {/* Center Vertical Indicator from selected peak */}
          <div className="cw-center-marker" aria-hidden="true">
            <span className="cw-center-tag">vgr.</span>
            <span className="cw-center-stem" />
          </div>

          {/* Wave Nodes positioned on every peak & trough */}
          <div className="cw-wave-nodes">
            {CHANNELS.map((ch, idx) => {
              // Signed shortest circular offset in [-3, 4]
              let offset = idx - activeIndex;
              if (offset > count / 2) offset -= count;
              if (offset <= -count / 2) offset += count;

              const isCenter = offset === 0;
              const isVisible = Math.abs(offset) <= 3;
              const x = offset * STEP_X;
              const y = (Math.abs(offset) % 2 === 0 ? -WAVE_AMP : WAVE_AMP);
              const scale = isCenter ? 1.24 : Math.max(0.76, 1 - Math.abs(offset) * 0.08);
              const opacity = isVisible ? (isCenter ? 1 : Math.max(0.45, 1 - Math.abs(offset) * 0.16)) : 0;

              return (
                <button
                  key={ch.id}
                  type="button"
                  className={`cw-wave-node${isCenter ? ' is-active' : ''}`}
                  style={{
                    transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${scale})`,
                    opacity,
                    pointerEvents: isVisible ? 'auto' : 'none',
                    zIndex: isCenter ? 10 : 5 - Math.abs(offset),
                  }}
                  aria-label={`${ch.name} — ${ch.handle}`}
                  aria-pressed={isCenter}
                  tabIndex={isVisible ? 0 : -1}
                  onClick={() => selectIndex(idx)}
                >
                  {isCenter ? <span className="cw-active-halo" aria-hidden="true" /> : null}
                  <span className="cw-node-icon">{ch.icon}</span>
                  <span className="cw-wave-node-label">{ch.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Carousel Prev / Next Controls + Active Channel Detail */}
        <div className="cw-active-panel cw-wave-panel" aria-live="polite">
          <div className="cw-carousel-controls">
            <button
              type="button"
              className="cw-arrow-btn"
              aria-label="Previous contact channel"
              onClick={() => selectIndex(activeIndex - 1)}
            >
              ‹
            </button>

            <div className="cw-active-meta">
              <strong className="cw-active-name">{active.name}</strong>
              <span className="cw-active-handle">{active.handle}</span>
            </div>

            <button
              type="button"
              className="cw-arrow-btn"
              aria-label="Next contact channel"
              onClick={() => selectIndex(activeIndex + 1)}
            >
              ›
            </button>
          </div>

          <div className="cw-active-actions">
            <a
              href={active.href}
              target={active.href.startsWith('http') ? '_blank' : undefined}
              rel={active.href.startsWith('http') ? 'noreferrer' : undefined}
              className="cw-primary-link"
            >
              {active.actionLabel}
            </a>
            {active.copyText ? (
              <button
                type="button"
                className="cw-copy-btn"
                onClick={() => handleCopy(active.copyText!)}
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
