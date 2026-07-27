"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import AwwwardsCarousel from "../../components/AwwwardsCarousel";
import styles from "./work.module.css";
import { 
  HERO_IDENTITY, 
  STATS, 
  SERVICES, 
  PROCESS_STEPS, 
  CLIENT_PRIVACY_NOTE, 
  TESTIMONIALS, 
  CONTACT_CTA 
} from "@/data/portfolioData";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function WorkContentOverlay({ progressRef }) {
  const contentRef = useRef(null);

  useEffect(() => {
    let rafId;
    const tick = () => {
      if (contentRef.current && progressRef.current !== undefined) {
        const p = progressRef.current;
        // Fade in work content seamlessly as portal expands (p = 0.35 -> 0.75) with zero empty gap
        const reveal = Math.min(Math.max((p - 0.35) / 0.4, 0), 1.0);
        
        // As p goes past 0.75, content translates upward smoothly
        const scrollDist = Math.max(p - 0.75, 0);
        const translateY = -scrollDist * 350;

        contentRef.current.style.opacity = String(reveal);
        contentRef.current.style.pointerEvents = reveal > 0.3 ? "all" : "none";
        contentRef.current.style.transform = `translate(-50%, ${translateY}px)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [progressRef]);

  return (
    <div
      ref={contentRef}
      style={{
        position: "fixed",
        top: "8vh",
        left: "50%",
        transform: "translate(-50%, 0px)",
        width: "90%",
        maxWidth: "1100px",
        zIndex: 10,
        opacity: 0,
        pointerEvents: "none",
        color: "#000000",
        paddingBottom: "10rem",
        willChange: "transform, opacity"
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "3.5rem" }}>
        
        {/* 1. Hero Identity & Role */}
        <div style={{
          backgroundColor: "#000000",
          color: "#ffffff",
          borderRadius: "20px",
          padding: "3rem 2.5rem",
          boxShadow: "0 20px 40px rgba(0,0,0,0.15)"
        }}>
          <p style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.85rem",
            color: "rgba(255, 255, 255, 0.6)",
            letterSpacing: "0.25em",
            textTransform: "uppercase",
            margin: "0 0 0.8rem 0"
          }}>
            [ PORTFOLIO / WORK OVERVIEW ]
          </p>
          <h2 style={{
            fontFamily: "var(--font-nevera)",
            fontSize: "clamp(2rem, 4vw, 3.8rem)",
            margin: "0 0 1rem 0",
            letterSpacing: "-0.02em",
            lineHeight: "1.1",
            textTransform: "uppercase"
          }}>
            {HERO_IDENTITY.role}
          </h2>
          <p style={{
            fontFamily: "var(--font-sans)",
            fontSize: "1.15rem",
            color: "rgba(255, 255, 255, 0.8)",
            lineHeight: "1.7",
            maxWidth: "75ch",
            margin: "0 0 2rem 0"
          }}>
            {HERO_IDENTITY.mission}
          </p>

          {/* Stats Bar */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "1.5rem",
            borderTop: "1px solid rgba(255, 255, 255, 0.15)",
            paddingTop: "1.8rem"
          }}>
            {STATS.map((stat, i) => (
              <div key={i}>
                <div style={{
                  fontFamily: "var(--font-nevera)",
                  fontSize: "2.2rem",
                  color: "#ffffff"
                }}>
                  {stat.value}
                </div>
                <div style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.8rem",
                  color: "rgba(255, 255, 255, 0.6)",
                  letterSpacing: "0.08em",
                  marginTop: "0.2rem"
                }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Services Grid */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <h3 style={{
            fontFamily: "var(--font-nevera)",
            fontSize: "2rem",
            color: "#000000",
            textTransform: "uppercase",
            margin: 0
          }}>
            CORE SERVICES
          </h3>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1.5rem"
          }}>
            {SERVICES.map((srv, i) => (
              <div key={i} style={{
                backgroundColor: "#ffffff",
                border: "2px solid #000000",
                borderRadius: "16px",
                padding: "2rem",
                boxShadow: "0 10px 25px rgba(0,0,0,0.05)"
              }}>
                <div style={{ fontSize: "1.8rem", marginBottom: "0.8rem", color: "#000000" }}>
                  {srv.icon}
                </div>
                <h4 style={{
                  fontFamily: "var(--font-nevera)",
                  fontSize: "1.3rem",
                  color: "#000000",
                  margin: "0 0 1rem 0",
                  textTransform: "uppercase"
                }}>
                  {srv.title}
                </h4>
                <ul style={{
                  margin: 0,
                  paddingLeft: "1rem",
                  color: "#333333",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.95rem",
                  lineHeight: "1.7"
                }}>
                  {srv.items.map((item, j) => (
                    <li key={j}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Process Steps */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <h3 style={{
            fontFamily: "var(--font-nevera)",
            fontSize: "2rem",
            color: "#000000",
            textTransform: "uppercase",
            margin: 0
          }}>
            DEVELOPMENT PROCESS
          </h3>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1.5rem"
          }}>
            {PROCESS_STEPS.map((step, i) => (
              <div key={i} style={{
                backgroundColor: "#000000",
                color: "#ffffff",
                borderRadius: "16px",
                padding: "2rem"
              }}>
                <span style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.85rem",
                  color: "rgba(255,255,255,0.5)",
                  letterSpacing: "0.2em"
                }}>
                  STEP {step.step}
                </span>
                <h4 style={{
                  fontFamily: "var(--font-nevera)",
                  fontSize: "1.25rem",
                  color: "#ffffff",
                  margin: "0.5rem 0 0.8rem 0",
                  textTransform: "uppercase"
                }}>
                  {step.title}
                </h4>
                <p style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.95rem",
                  color: "rgba(255,255,255,0.75)",
                  lineHeight: "1.6",
                  margin: 0
                }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Client Privacy & NDA Note */}
        <div style={{
          backgroundColor: "#ffffff",
          border: "2px solid #000000",
          borderRadius: "20px",
          padding: "2.5rem",
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)"
        }}>
          <h3 style={{
            fontFamily: "var(--font-nevera)",
            fontSize: "1.6rem",
            color: "#000000",
            margin: "0 0 1rem 0",
            textTransform: "uppercase"
          }}>
            {CLIENT_PRIVACY_NOTE.title}
          </h3>
          <p style={{
            fontFamily: "var(--font-sans)",
            fontSize: "1.05rem",
            color: "#222222",
            lineHeight: "1.8",
            margin: 0
          }}>
            {CLIENT_PRIVACY_NOTE.content}
          </p>
        </div>

        {/* 5. Client Testimonials */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <h3 style={{
            fontFamily: "var(--font-nevera)",
            fontSize: "2rem",
            color: "#000000",
            textTransform: "uppercase",
            margin: 0
          }}>
            CLIENT TESTIMONIALS
          </h3>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "1.5rem"
          }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} style={{
                backgroundColor: "#000000",
                color: "#ffffff",
                borderRadius: "16px",
                padding: "2rem",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between"
              }}>
                <p style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "1rem",
                  fontStyle: "italic",
                  color: "rgba(255,255,255,0.85)",
                  lineHeight: "1.7",
                  margin: "0 0 1.5rem 0"
                }}>
                  "{t.quote}"
                </p>
                <div>
                  <h5 style={{
                    fontFamily: "var(--font-nevera)",
                    fontSize: "1.1rem",
                    color: "#ffffff",
                    margin: 0,
                    textTransform: "uppercase"
                  }}>
                    {t.author}
                  </h5>
                  <p style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.8rem",
                    color: "rgba(255,255,255,0.5)",
                    margin: "0.2rem 0 0 0"
                  }}>
                    {t.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Contact CTA */}
        <div style={{
          backgroundColor: "#000000",
          color: "#ffffff",
          borderRadius: "20px",
          padding: "3.5rem 2.5rem",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.2rem"
        }}>
          <h3 style={{
            fontFamily: "var(--font-nevera)",
            fontSize: "clamp(2rem, 4vw, 3.5rem)",
            margin: 0,
            textTransform: "uppercase",
            letterSpacing: "-0.02em"
          }}>
            {CONTACT_CTA.headline}
          </h3>
          <p style={{
            fontFamily: "var(--font-sans)",
            fontSize: "1.1rem",
            color: "rgba(255,255,255,0.75)",
            maxWidth: "50ch",
            margin: 0
          }}>
            {CONTACT_CTA.subtext}
          </p>
          <a
            href="/contact"
            style={{
              display: "inline-block",
              marginTop: "1rem",
              backgroundColor: "#ffffff",
              color: "#000000",
              padding: "0.9rem 2.2rem",
              borderRadius: "100px",
              fontFamily: "var(--font-mono)",
              fontWeight: "bold",
              fontSize: "0.9rem",
              letterSpacing: "0.1em",
              textDecoration: "none",
              textTransform: "uppercase",
              transition: "transform 0.3s ease"
            }}
          >
            GET IN TOUCH →
          </a>
        </div>

      </div>
    </div>
  );
}

export default function Work() {
  const pageRef      = useRef(null);
  const progressRef  = useRef(0);   // smoothed value — read by the 3D canvas every frame
  const targetRef    = useRef(0);   // raw accumulated scroll target
  const rafRef       = useRef(null);

  useEffect(() => {
    // Force white background and lock native scroll
    document.documentElement.style.backgroundColor = "#ffffff";
    document.body.style.backgroundColor = "#ffffff";
    document.body.style.overflow = "hidden";

    const ctx = gsap.context(() => {
      gsap.from(".hero-word", {
        y: "110%",
        opacity: 0,
        duration: 1.4,
        stagger: 0.1,
        ease: "power4.out",
        delay: 0.3,
      });
    });

    // ── Smooth damping loop ───────────────────────────────────────────────
    // Each frame, lerp progressRef toward targetRef with factor 0.06
    // → slow, cinematic, weighted scroll feel
    const LERP_FACTOR = 0.06;

    const tick = () => {
      const current = progressRef.current;
      const target  = targetRef.current;
      const diff    = target - current;

      if (Math.abs(diff) > 0.0001) {
        progressRef.current = current + diff * LERP_FACTOR;

        const p = progressRef.current;
        // Phase 1: Text disappears first during initial scroll (0 -> 0.35)
        const textPhase   = Math.min(p / 0.35, 1.0);
        const textOpacity = Math.max(1.0 - textPhase, 0);
        const textScale   = 1.0 + textPhase * 0.15;
        const textY       = -60 * textPhase;

        gsap.set(".heroCenteredBox", {
          scale: textScale,
          opacity: textOpacity,
          y: textY,
          transformOrigin: "center center",
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    // ── Wheel & Touch handlers: accumulate raw scroll target ──────────────
    let touchStartY = 0;

    const handleWheel = (e) => {
      targetRef.current += e.deltaY * 0.0012;
      if (targetRef.current < 0)    targetRef.current = 0;
      if (targetRef.current > 6.0)  targetRef.current = 6.0;
    };

    const handleTouchStart = (e) => {
      if (e.touches.length > 0) {
        touchStartY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        const deltaY = touchStartY - e.touches[0].clientY;
        touchStartY = e.touches[0].clientY;
        targetRef.current += deltaY * 0.0025;
        if (targetRef.current < 0)   targetRef.current = 0;
        if (targetRef.current > 6.0) targetRef.current = 6.0;
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      cancelAnimationFrame(rafRef.current);
      ctx.revert();
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      document.documentElement.style.backgroundColor = "";
      document.body.style.backgroundColor = "";
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <main className={styles.page} ref={pageRef} style={{ height: "100vh", overflow: "hidden" }}>
      {/* ── Static Viewport Text (In Background) ── */}
      <div className={styles.staticSection}>
        <div className={`heroCenteredBox ${styles.heroCenteredBox}`}>
          <h1 className={styles.heroTitleCentered}>
            {["ENGINEERED", "EXPERIENCES"].map((word, i) => (
              <span key={i} className={styles.wordMask}>
                <span className="hero-word" style={{ display: "inline-block" }}>{word}</span>
              </span>
            ))}
          </h1>
          <p className={styles.staticIndicator}>WHEEL/SCROLL TO ENTER THE PORTAL</p>
        </div>
      </div>

      {/* 3D WebGL Monochromatic Portal (In Front of Text) */}
      <AwwwardsCarousel progressRef={progressRef} />

      {/* Work & Portfolio Content Section (Appears after portal scroll) */}
      <WorkContentOverlay progressRef={progressRef} />
    </main>
  );
}
