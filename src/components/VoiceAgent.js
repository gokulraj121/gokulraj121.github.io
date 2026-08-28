"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./VoiceAgent.module.css";

// ─── 3D ISOMETRIC SOCIAL ICONS (SVG) ────────────────────────────────────────
function Icon3DGmail() {
  return (
    <svg width="34" height="34" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gmGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ea4335" />
          <stop offset="100%" stopColor="#c5221f" />
        </linearGradient>
        <filter id="gmShadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#ea4335" floodOpacity="0.35" />
        </filter>
      </defs>
      <g filter="url(#gmShadow)">
        <rect x="6" y="14" width="52" height="36" rx="8" fill="url(#gmGrad)" />
        <path d="M8 18L32 35L56 18V46C56 48.2 54.2 50 52 50H12C9.8 50 8 48.2 8 46V18Z" fill="#ffffff" />
        <path d="M6 16L32 34L8 48V16Z" fill="#d93025" opacity="0.9" />
        <path d="M58 16L32 34L56 48V16Z" fill="#d93025" opacity="0.9" />
        <path d="M6 16C6 14.9 6.9 14 8 14H56C57.1 14 58 14.9 58 16L32 34L6 16Z" fill="#ea4335" />
      </g>
    </svg>
  );
}

function Icon3DLinkedIn() {
  return (
    <svg width="34" height="34" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="liGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0077b5" />
          <stop offset="100%" stopColor="#005582" />
        </linearGradient>
        <filter id="liShadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#0077b5" floodOpacity="0.35" />
        </filter>
      </defs>
      <g filter="url(#liShadow)">
        <rect x="8" y="8" width="48" height="48" rx="12" fill="url(#liGrad)" />
        <ellipse cx="22" cy="22" rx="3.5" ry="3.5" fill="#ffffff" />
        <rect x="18.5" y="28" width="7" height="18" rx="2" fill="#ffffff" />
        <path d="M30 28H36.5V31C37.8 28.8 40.5 27.5 44 27.5C49.5 27.5 52 31 52 37.5V46H45V38.5C45 35 43.5 33.5 41 33.5C38 33.5 36.5 35.5 36.5 39V46H30V28Z" fill="#ffffff" />
      </g>
    </svg>
  );
}

function Icon3DGitHub() {
  return (
    <svg width="34" height="34" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ghGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#24292e" />
          <stop offset="100%" stopColor="#0f1115" />
        </linearGradient>
        <filter id="ghShadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#000000" floodOpacity="0.4" />
        </filter>
      </defs>
      <g filter="url(#ghShadow)">
        <rect x="8" y="8" width="48" height="48" rx="12" fill="url(#ghGrad)" />
        <path fillRule="evenodd" clipRule="evenodd" d="M32 16C23.16 16 16 23.16 16 32C16 39.08 20.58 45.06 26.94 47.18C27.74 47.32 28.04 46.84 28.04 46.42C28.04 46.04 28.02 44.78 28.02 43.44C24 44.18 22.96 42.26 22.64 41.36C22.46 40.9 21.68 39.5 21 39.12C20.44 38.82 19.64 38.08 20.98 38.06C22.24 38.04 23.14 39.22 23.44 39.7C24.88 42.12 27.18 41.44 28.1 41.02C28.24 39.98 28.66 39.28 29.12 38.88C25.56 38.48 21.84 37.1 21.84 30.98C21.84 29.24 22.46 27.8 23.48 26.68C23.32 26.28 22.76 24.64 23.64 22.44C23.64 22.44 24.98 22.02 28.04 24.08C29.32 23.72 30.68 23.54 32.04 23.54C33.4 23.54 34.76 23.72 36.04 24.08C39.1 22 40.44 22.44 40.44 22.44C41.32 24.64 40.76 26.28 40.6 26.68C41.62 27.8 42.24 29.22 42.24 30.98C42.24 37.12 38.5 38.48 34.94 38.88C35.52 39.38 36.02 40.34 36.02 41.84C36.02 43.98 36 45.72 36 46.42C36 46.84 36.3 47.34 37.1 47.18C43.42 45.06 48 39.06 48 32C48 23.16 40.84 16 32 16Z" fill="#ffffff" />
      </g>
    </svg>
  );
}

function Icon3DReddit() {
  return (
    <svg width="34" height="34" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rdGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff5722" />
          <stop offset="100%" stopColor="#ff4500" />
        </linearGradient>
        <filter id="rdShadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#ff4500" floodOpacity="0.35" />
        </filter>
      </defs>
      <g filter="url(#rdShadow)">
        <rect x="8" y="8" width="48" height="48" rx="12" fill="url(#rdGrad)" />
        <circle cx="32" cy="34" r="11" fill="#ffffff" />
        <circle cx="20" cy="32" r="3.2" fill="#ffffff" />
        <circle cx="44" cy="32" r="3.2" fill="#ffffff" />
        <circle cx="28" cy="33.5" r="2" fill="#ff4500" />
        <circle cx="36" cy="33.5" r="2" fill="#ff4500" />
        <path d="M26.5 37.5C28.5 40 35.5 40 37.5 37.5" stroke="#ff4500" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M32 23V17L37 19" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="39" cy="19" r="2.2" fill="#ffffff" />
      </g>
    </svg>
  );
}

function Icon3DDiscord() {
  return (
    <svg width="34" height="34" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="dcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5865f2" />
          <stop offset="100%" stopColor="#4752c4" />
        </linearGradient>
        <filter id="dcShadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#5865f2" floodOpacity="0.35" />
        </filter>
      </defs>
      <g filter="url(#dcShadow)">
        <rect x="8" y="8" width="48" height="48" rx="12" fill="url(#dcGrad)" />
        <path d="M43.5 21C40.6 19.6 37.5 18.6 34.2 18C33.8 18.7 33.3 19.7 33 20.5C29.5 20 26 20 22.5 20.5C22.2 19.7 21.7 18.7 21.3 18C18 18.6 14.9 19.6 12 21C6.2 29.8 4.6 38.3 5.4 46.7C9.3 49.6 13 51.4 16.7 52.5C17.6 51.3 18.4 50 19.1 48.6C17.7 48.1 16.4 47.4 15.2 46.6C15.5 46.4 15.8 46.2 16.1 46C23.2 49.3 31 49.3 38 46C38.3 46.2 38.6 46.4 38.9 46.6C37.7 47.4 36.4 48.1 35.1 48.6C35.8 50 36.6 51.3 37.5 52.5C41.2 51.4 44.9 49.6 48.8 46.7C49.7 37 47.4 28.6 43.5 21ZM20.8 39.5C18.6 39.5 16.8 37.5 16.8 35C16.8 32.5 18.6 30.5 20.8 30.5C23 30.5 24.8 32.5 24.8 35C24.8 37.5 23 39.5 20.8 39.5ZM34.7 39.5C32.5 39.5 30.7 37.5 30.7 35C30.7 32.5 32.5 30.5 34.7 30.5C36.9 30.5 38.7 32.5 38.7 35C38.7 37.5 36.9 39.5 34.7 39.5Z" fill="#ffffff" transform="scale(0.85) translate(6, 6)" />
      </g>
    </svg>
  );
}

export default function VoiceAgent() {
  const eyeLeft = useRef(null);
  const eyeRight = useRef(null);
  const containerRef = useRef(null);
  const eyeGroup = useRef(null);
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    // Blinking logic
    const blink = () => {
      if (!eyeLeft.current || !eyeRight.current) return;

      const isDouble = Math.random() > 0.7;
      
      const tl = gsap.timeline();
      tl.to([eyeLeft.current, eyeRight.current], {
        scaleY: 0.1,
        duration: 0.1,
        ease: "power2.inOut",
      }).to([eyeLeft.current, eyeRight.current], {
        scaleY: 1,
        duration: 0.1,
        ease: "power2.inOut",
      });

      if (isDouble) {
        tl.to([eyeLeft.current, eyeRight.current], {
          scaleY: 0.1,
          duration: 0.1,
          ease: "power2.inOut",
        }).to([eyeLeft.current, eyeRight.current], {
          scaleY: 1,
          duration: 0.1,
          ease: "power2.inOut",
        });
      }

      blinkTimerRef.current = setTimeout(blink, 2000 + Math.random() * 4000);
    };

    const blinkTimerRef = { current: setTimeout(blink, 2000) };

    // Mouse tracking logic for the eyes
    const handleMouseMove = (e) => {
      if (!containerRef.current || !eyeGroup.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const deltaX = e.clientX - centerX;
      const deltaY = e.clientY - centerY;
      
      const maxMove = 12; 
      const moveX = (deltaX / window.innerWidth) * maxMove * 2;
      const moveY = (deltaY / window.innerHeight) * maxMove * 2;
      
      gsap.to(eyeGroup.current, {
        x: moveX,
        y: moveY - 20,
        duration: 0.5,
        ease: "power2.out"
      });
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      clearTimeout(blinkTimerRef.current);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  const satellites = [
    {
      id: "gmail",
      label: "Gmail",
      href: "mailto:rajgokul204@gmail.com",
      Icon: Icon3DGmail,
      x: 0,
      y: -185,
      floatClass: styles.float1
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/gokulraj121",
      target: "_blank",
      Icon: Icon3DLinkedIn,
      x: -185,
      y: -85,
      floatClass: styles.float2
    },
    {
      id: "github",
      label: "GitHub",
      href: "https://github.com/gokulraj121",
      target: "_blank",
      Icon: Icon3DGitHub,
      x: 185,
      y: -85,
      floatClass: styles.float3
    },
    {
      id: "reddit",
      label: "Reddit",
      href: "https://www.reddit.com/r/Buildora/",
      target: "_blank",
      Icon: Icon3DReddit,
      x: 165,
      y: 95,
      floatClass: styles.float4
    },
    {
      id: "discord",
      label: "Discord",
      href: "https://discord.gg/YRuMt9v5cr",
      target: "_blank",
      Icon: Icon3DDiscord,
      x: -165,
      y: 95,
      floatClass: styles.float5
    }
  ];

  return (
    <div className={styles.draggableWrapper} style={{ position: "relative" }}>
      <div className={styles.agentWrapper}>
        {/* Central Orb Group (Face + Liquid Ring Aura + Orbiting Satellites) */}
        <div className={styles.orbContainer}>
          <div className={styles.liquidRing} />
          
          <div 
            className={styles.iceFace} 
            ref={containerRef}
            onClick={() => setIsExpanded(!isExpanded)}
            style={{ cursor: "pointer" }}
          >
            <div className={styles.eyeContainer} ref={eyeGroup}>
              <div className={styles.eye} ref={eyeLeft} />
              <div className={styles.eye} ref={eyeRight} />
            </div>
          </div>
          
          {/* Floating Orbital Satellites around AI Orb */}
          <div className={styles.orbitArea}>
            {satellites.map((sat) => {
              const IconComponent = sat.Icon;
              return (
                <a
                  key={sat.id}
                  href={sat.href}
                  target={sat.target}
                  rel={sat.target ? "noopener noreferrer" : undefined}
                  className={styles.satelliteNode}
                  style={{
                    left: `calc(50% + ${sat.x}px)`,
                    top: `calc(50% + ${sat.y}px)`,
                    transform: isExpanded 
                      ? "translate(-50%, -50%) scale(1)" 
                      : "translate(-50%, -50%) scale(0)",
                    opacity: isExpanded ? 1 : 0,
                    pointerEvents: isExpanded ? "auto" : "none"
                  }}
                >
                  <div className={`${styles.innerBob} ${sat.floatClass}`}>
                    <div className={styles.glassCircle}>
                      <IconComponent />
                    </div>
                    <span className={styles.nodeLabel}>{sat.label}</span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        <div className={styles.statusText} onClick={() => setIsExpanded(!isExpanded)}>
          <div className={styles.statusIndicator} />
          {isExpanded ? "CHANNELS ACTIVE" : "CLICK TO EXPAND"}
        </div>
      </div>
    </div>
  );
}

