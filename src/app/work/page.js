"use client";

import { useEffect, useRef, useState } from "react";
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

// ─── Interactive 3D Work Deck (Appears after portal flythrough) ───────────────────────
function InteractiveWorkDeck({ progressRef, targetRef }) {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [activeService, setActiveService] = useState(0);
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);
  const [deckProgress, setDeckProgress] = useState(0);
  const deckRef = useRef(null);

  const sections = [
    { id: "overview", label: "01 OVERVIEW", targetP: 1.1 },
    { id: "services", label: "02 SERVICES", targetP: 2.0 },
    { id: "process",  label: "03 PROCESS",  targetP: 2.9 },
    { id: "privacy",  label: "04 PRIVACY",  targetP: 3.8 },
    { id: "reviews",  label: "05 REVIEWS",  targetP: 4.7 },
    { id: "contact",  label: "06 CONTACT",  targetP: 5.6 },
  ];

  useEffect(() => {
    let rafId;
    const tick = () => {
      if (progressRef.current !== undefined) {
        const p = progressRef.current;
        setDeckProgress(p);

        // Stage mapping across scroll progress (0.75 -> 6.5)
        if (p < 0.75) {
          setActiveSectionIdx(-1);
        } else if (p < 1.6) {
          setActiveSectionIdx(0);
        } else if (p < 2.5) {
          setActiveSectionIdx(1);
        } else if (p < 3.4) {
          setActiveSectionIdx(2);
        } else if (p < 4.3) {
          setActiveSectionIdx(3);
        } else if (p < 5.2) {
          setActiveSectionIdx(4);
        } else {
          setActiveSectionIdx(5);
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [progressRef]);

  if (deckProgress < 0.35) return null;

  const deckVisibility = Math.min(Math.max((deckProgress - 0.35) / 0.4, 0), 1.0);

  const jumpToStage = (targetP) => {
    if (targetRef) {
      targetRef.current = targetP;
    }
  };

  return (
    <div
      ref={deckRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10,
        opacity: deckVisibility,
        pointerEvents: deckVisibility > 0.3 ? "all" : "none",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "5vh 1.5rem",
        overflow: "hidden"
      }}
    >
      {/* Interactive Navigation HUD (Top Floating Pill) */}
      <div
        style={{
          position: "fixed",
          top: "4.8rem",
          zIndex: 30,
          display: "flex",
          gap: "6px",
          flexWrap: "wrap",
          justifyContent: "center",
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(16px)",
          border: "1.5px solid #000000",
          borderRadius: "100px",
          padding: "5px 10px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
          transition: "all 0.4s ease"
        }}
      >
        {sections.map((sec, idx) => {
          const isActive = idx === activeSectionIdx;
          return (
            <button
              key={sec.id}
              onClick={() => jumpToStage(sec.targetP)}
              style={{
                backgroundColor: isActive ? "#000000" : "transparent",
                color: isActive ? "#ffffff" : "#000000",
                border: "none",
                borderRadius: "100px",
                padding: "6px 14px",
                fontFamily: "var(--font-mono)",
                fontSize: "0.75rem",
                letterSpacing: "0.08em",
                fontWeight: isActive ? "600" : "400",
                cursor: "pointer",
                transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
              }}
            >
              {sec.label}
            </button>
          );
        })}
      </div>

      {/* 3D Stage Deck Container */}
      <div style={{
        width: "100%",
        maxWidth: "1050px",
        height: "72vh",
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginTop: "3rem"
      }}>
        
        {/* Stage 1: Overview & Metrics */}
        <StageCard isActive={activeSectionIdx === 0}>
          <div style={{
            backgroundColor: "#000000",
            color: "#ffffff",
            borderRadius: "24px",
            padding: "2.8rem 2.4rem",
            width: "100%",
            boxShadow: "0 30px 60px rgba(0,0,0,0.25)"
          }}>
            <p style={stageBadgeStyle}>01 / OVERVIEW</p>
            <h2 style={{
              fontFamily: "var(--font-nevera)",
              fontSize: "clamp(2rem, 4.5vw, 3.8rem)",
              margin: "0 0 0.8rem 0",
              lineHeight: "1.05",
              textTransform: "uppercase"
            }}>
              {HERO_IDENTITY.role}
            </h2>
            <p style={{
              fontFamily: "var(--font-sans)",
              fontSize: "1.1rem",
              color: "rgba(255,255,255,0.8)",
              lineHeight: "1.7",
              marginBottom: "2rem",
              maxWidth: "75ch"
            }}>
              {HERO_IDENTITY.mission}
            </p>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: "1.2rem",
              borderTop: "1px solid rgba(255,255,255,0.15)",
              paddingTop: "1.5rem"
            }}>
              {STATS.map((s, i) => (
                <div key={i} style={interactiveStatCardStyle}>
                  <div style={{ fontFamily: "var(--font-nevera)", fontSize: "2.3rem", color: "#ffffff" }}>
                    {s.value}
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "rgba(255,255,255,0.6)", marginTop: "0.3rem" }}>
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </StageCard>

        {/* Stage 2: Core Services Matrix */}
        <StageCard isActive={activeSectionIdx === 1}>
          <div style={{
            backgroundColor: "#ffffff",
            border: "2px solid #000000",
            borderRadius: "24px",
            padding: "2.5rem 2.2rem",
            width: "100%",
            boxShadow: "0 30px 60px rgba(0,0,0,0.12)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
              <p style={{ ...stageBadgeStyle, color: "#000000", border: "1.5px solid #000000", margin: 0 }}>02 / SERVICES</p>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem", color: "#444444" }}>CLICK OR HOVER A SERVICE TO INSPECT</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "1.2rem" }}>
              {SERVICES.map((srv, idx) => {
                const isSelected = activeService === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => setActiveService(idx)}
                    onMouseEnter={() => setActiveService(idx)}
                    style={{
                      backgroundColor: isSelected ? "#000000" : "rgba(0,0,0,0.03)",
                      color: isSelected ? "#ffffff" : "#000000",
                      border: "1.5px solid #000000",
                      borderRadius: "16px",
                      padding: "1.5rem",
                      cursor: "pointer",
                      transform: isSelected ? "translateY(-4px)" : "translateY(0)",
                      boxShadow: isSelected ? "0 12px 24px rgba(0,0,0,0.2)" : "none",
                      transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
                    }}
                  >
                    <div style={{ fontSize: "1.6rem", marginBottom: "0.5rem" }}>{srv.icon}</div>
                    <h4 style={{ fontFamily: "var(--font-nevera)", fontSize: "1.2rem", margin: "0 0 0.8rem 0", textTransform: "uppercase" }}>{srv.title}</h4>
                    <ul style={{ margin: 0, paddingLeft: "1rem", fontSize: "0.85rem", opacity: isSelected ? 0.95 : 0.75, lineHeight: "1.6" }}>
                      {srv.items.map((it, j) => (
                        <li key={j}>{it}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </StageCard>

        {/* Stage 3: Interactive Process Timeline */}
        <StageCard isActive={activeSectionIdx === 2}>
          <div style={{
            backgroundColor: "#000000",
            color: "#ffffff",
            borderRadius: "24px",
            padding: "2.6rem 2.2rem",
            width: "100%",
            boxShadow: "0 30px 60px rgba(0,0,0,0.25)"
          }}>
            <p style={stageBadgeStyle}>03 / DEVELOPMENT PROCESS</p>
            <h3 style={{ fontFamily: "var(--font-nevera)", fontSize: "2rem", marginBottom: "1.8rem", textTransform: "uppercase", margin: "0 0 1.5rem 0" }}>
              FROM VISION TO DEPLOYMENT
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "1.2rem" }}>
              {PROCESS_STEPS.map((step, i) => (
                <div key={i} style={{
                  backgroundColor: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  borderRadius: "16px",
                  padding: "1.5rem",
                  transition: "all 0.3s ease"
                }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem", color: "rgba(255,255,255,0.5)", marginBottom: "0.4rem" }}>
                    STEP {step.step}
                  </div>
                  <h4 style={{ fontFamily: "var(--font-nevera)", fontSize: "1.15rem", color: "#ffffff", margin: "0 0 0.6rem 0", textTransform: "uppercase" }}>
                    {step.title}
                  </h4>
                  <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.88rem", color: "rgba(255,255,255,0.75)", lineHeight: "1.6", margin: 0 }}>
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </StageCard>

        {/* Stage 4: Client Privacy & NDA Note */}
        <StageCard isActive={activeSectionIdx === 3}>
          <div style={{
            backgroundColor: "#ffffff",
            border: "2px solid #000000",
            borderRadius: "24px",
            padding: "2.8rem 2.4rem",
            width: "100%",
            boxShadow: "0 30px 60px rgba(0,0,0,0.12)"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "1.2rem" }}>
              <span style={{ fontSize: "1.8rem" }}>🔒</span>
              <p style={{ ...stageBadgeStyle, color: "#000000", border: "1.5px solid #000000", margin: 0 }}>04 / SECURITY & NDAS</p>
            </div>
            <h3 style={{ fontFamily: "var(--font-nevera)", fontSize: "2rem", color: "#000000", margin: "0 0 1rem 0", textTransform: "uppercase" }}>
              {CLIENT_PRIVACY_NOTE.title}
            </h3>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "1.08rem", color: "#111111", lineHeight: "1.8", margin: 0 }}>
              {CLIENT_PRIVACY_NOTE.content}
            </p>
          </div>
        </StageCard>

        {/* Stage 5: Client Testimonials */}
        <StageCard isActive={activeSectionIdx === 4}>
          <div style={{
            backgroundColor: "#000000",
            color: "#ffffff",
            borderRadius: "24px",
            padding: "2.6rem 2.2rem",
            width: "100%",
            boxShadow: "0 30px 60px rgba(0,0,0,0.25)"
          }}>
            <p style={stageBadgeStyle}>05 / CLIENT TESTIMONIALS</p>
            
            {/* Interactive Client Tabs */}
            <div style={{ display: "flex", gap: "10px", margin: "1.2rem 0 1.5rem 0", flexWrap: "wrap" }}>
              {TESTIMONIALS.map((t, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTestimonial(idx)}
                  style={{
                    backgroundColor: activeTestimonial === idx ? "#ffffff" : "rgba(255,255,255,0.1)",
                    color: activeTestimonial === idx ? "#000000" : "#ffffff",
                    border: "none",
                    borderRadius: "100px",
                    padding: "0.5rem 1.2rem",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.85rem",
                    fontWeight: activeTestimonial === idx ? "600" : "400",
                    cursor: "pointer",
                    transition: "all 0.3s ease"
                  }}
                >
                  {t.author}
                </button>
              ))}
            </div>

            {/* Active Testimonial Card */}
            <div style={{
              backgroundColor: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: "16px",
              padding: "2rem",
              minHeight: "170px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between"
            }}>
              <p style={{
                fontFamily: "var(--font-sans)",
                fontSize: "1.15rem",
                fontStyle: "italic",
                color: "#e2e8f0",
                lineHeight: "1.8",
                margin: "0 0 1.5rem 0"
              }}>
                "{TESTIMONIALS[activeTestimonial].quote}"
              </p>
              <div>
                <h4 style={{ fontFamily: "var(--font-nevera)", fontSize: "1.2rem", margin: 0, textTransform: "uppercase" }}>
                  {TESTIMONIALS[activeTestimonial].author}
                </h4>
                <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem", color: "rgba(255,255,255,0.5)", margin: "0.2rem 0 0 0" }}>
                  {TESTIMONIALS[activeTestimonial].role}
                </p>
              </div>
            </div>
          </div>
        </StageCard>

        {/* Stage 6: Contact Call to Action */}
        <StageCard isActive={activeSectionIdx === 5}>
          <div style={{
            backgroundColor: "#000000",
            color: "#ffffff",
            borderRadius: "24px",
            padding: "3.2rem 2.2rem",
            textAlign: "center",
            width: "100%",
            boxShadow: "0 30px 60px rgba(0,0,0,0.3)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "1.4rem"
          }}>
            <p style={stageBadgeStyle}>06 / GET IN TOUCH</p>
            <h2 style={{
              fontFamily: "var(--font-nevera)",
              fontSize: "clamp(2rem, 5vw, 3.8rem)",
              margin: 0,
              textTransform: "uppercase",
              lineHeight: "1.05"
            }}>
              {CONTACT_CTA.headline}
            </h2>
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
                marginTop: "0.8rem",
                backgroundColor: "#ffffff",
                color: "#000000",
                padding: "1rem 2.5rem",
                borderRadius: "100px",
                fontFamily: "var(--font-mono)",
                fontWeight: "bold",
                fontSize: "0.95rem",
                letterSpacing: "0.1em",
                textDecoration: "none",
                textTransform: "uppercase",
                boxShadow: "0 10px 25px rgba(255,255,255,0.2)",
                transition: "transform 0.3s ease"
              }}
            >
              GET IN TOUCH →
            </a>
          </div>
        </StageCard>

      </div>
    </div>
  );
}

// StageCard Component for 3D Deck Transitions
function StageCard({ isActive, children }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: isActive ? 1 : 0,
        transform: isActive ? "scale(1) translateY(0px) rotateX(0deg)" : "scale(0.92) translateY(40px) rotateX(-5deg)",
        pointerEvents: isActive ? "all" : "none",
        transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1)",
        willChange: "transform, opacity"
      }}
    >
      {children}
    </div>
  );
}

const stageBadgeStyle = {
  display: "inline-block",
  fontFamily: "var(--font-mono)",
  fontSize: "0.75rem",
  color: "rgba(255, 255, 255, 0.6)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  borderRadius: "100px",
  padding: "0.3rem 0.9rem",
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  marginBottom: "1.2rem"
};

const interactiveStatCardStyle = {
  backgroundColor: "rgba(255, 255, 255, 0.06)",
  border: "1px solid rgba(255, 255, 255, 0.15)",
  borderRadius: "14px",
  padding: "1.2rem 1.4rem"
};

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
      if (targetRef.current > 6.5)  targetRef.current = 6.5;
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
        if (targetRef.current > 6.5) targetRef.current = 6.5;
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

      {/* Work & Portfolio Interactive 3D Scroll Deck */}
      <InteractiveWorkDeck progressRef={progressRef} targetRef={targetRef} />
    </main>
  );
}
