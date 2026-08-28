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

// ─── Interactive3DBook (3D Hinge Page-Flipping Folio with 3D Spin Entrance & Exit) ───
function Interactive3DBook({ progressRef, targetRef }) {
  const [currentLeaf, setCurrentLeaf] = useState(0);
  const [activeService, setActiveService] = useState(0);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const bookContainerRef = useRef(null);

  const leaves = [
    { id: "cover", label: "00 / COVER", targetP: 1.2 },
    { id: "overview", label: "01 / OVERVIEW", targetP: 2.2 },
    { id: "services", label: "02 / SERVICES", targetP: 3.2 },
    { id: "process", label: "03 / PROCESS", targetP: 4.2 },
    { id: "contact", label: "04 / CONTACT", targetP: 5.2 },
    { id: "close", label: "05 / PORTAL EXIT", targetP: 6.2 },
  ];

  // Sync scroll progress with entrance, page flip, and exit closing
  useEffect(() => {
    let rafId;
    const tick = () => {
      if (bookContainerRef.current && progressRef.current !== undefined) {
        const p = progressRef.current;
        
        // 1. Entrance (p = 0.9 -> 1.5) & Exit Book Closing (p = 5.0 -> 6.0)
        const entrance = Math.min(Math.max((p - 0.9) / 0.45, 0), 1.0);
        let exit = 0;
        if (p > 5.0) {
          exit = Math.min(Math.max((p - 5.0) / 0.8, 0), 1.0);
        }

        const translateY = (1.0 - entrance) * 220;  // Entrance from bottom
        const translateX = -exit * 850;             // Exit glides from RIGHT TO LEFT (-850px offscreen left!)
        const spinY = (1.0 - entrance) * -180 + exit * -25;
        const scale = (0.65 + entrance * 0.35) * (1.0 - exit * 0.3);
        const opacity = entrance * (1.0 - exit);

        bookContainerRef.current.style.opacity = String(opacity);
        bookContainerRef.current.style.pointerEvents = opacity > 0.2 ? "all" : "none";
        bookContainerRef.current.style.transform = `translate(${translateX}px, ${translateY}px) rotateY(${spinY}deg) scale(${scale})`;

        // 2. Leaf flip sequence & back cover closing trigger
        if (p < 1.6) setCurrentLeaf(0);       // CLOSED FRONT COVER
        else if (p < 2.6) setCurrentLeaf(1);  // Open book & Flip Leaf 0 -> reveal 01 Overview
        else if (p < 3.6) setCurrentLeaf(2);  // Flip Leaf 1 -> reveal 02 Services
        else if (p < 4.6) setCurrentLeaf(3);  // Flip Leaf 2 -> reveal 03 Process
        else if (p < 5.0) setCurrentLeaf(4);  // Flip Leaf 3 -> reveal 04 Contact CTA
        else setCurrentLeaf(5);               // CLOSED BACK COVER EXIT TO PORTAL
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [progressRef]);

  // Real-time 3D Mouse Parallax Tilt
  const handleMouseMove = (e) => {
    if (!bookContainerRef.current) return;
    const rect = bookContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setTilt({
      rx: -(y / (rect.height / 2)) * 8,
      ry: (x / (rect.width / 2)) * 8
    });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  const jumpToLeaf = (idx) => {
    setCurrentLeaf(idx);
    if (targetRef) {
      targetRef.current = leaves[idx].targetP;
    }
  };

  const isClosed = currentLeaf === 0 || currentLeaf === 5;

  return (
    <div
      ref={bookContainerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "4vh 1.5rem",
        perspective: "1400px"
      }}
    >
      {/* Floating Book Navigation HUD */}
      <div
        style={{
          position: "fixed",
          top: "4.8rem",
          zIndex: 50,
          display: "flex",
          gap: "6px",
          flexWrap: "wrap",
          justifyContent: "center",
          backgroundColor: "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(16px)",
          border: "1.5px solid #000000",
          borderRadius: "100px",
          padding: "5px 12px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.12)"
        }}
      >
        {leaves.map((l, idx) => (
          <button
            key={l.id}
            onClick={() => jumpToLeaf(idx)}
            style={{
              backgroundColor: currentLeaf === idx ? "#000000" : "transparent",
              color: currentLeaf === idx ? "#ffffff" : "#000000",
              border: "none",
              borderRadius: "100px",
              padding: "6px 14px",
              fontFamily: "var(--font-mono)",
              fontSize: "0.75rem",
              letterSpacing: "0.08em",
              fontWeight: currentLeaf === idx ? "600" : "400",
              cursor: "pointer",
              transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
            }}
          >
            {l.label}
          </button>
        ))}
      </div>

      {/* 3D Hardcover Portfolio Book Container */}
      <div
        style={{
          width: "100%",
          maxWidth: isClosed ? "560px" : "1120px",
          height: "74vh",
          minHeight: "560px",
          position: "relative",
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: "max-width 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
          boxShadow: "0 50px 100px rgba(0,0,0,0.45), 0 12px 0 #1a1a1a, 0 20px 0 #0d0d0d",
          borderRadius: "26px",
          backgroundColor: "#000000",
          border: "3.5px solid #000000"
        }}
      >
        {/* Inner Left Base Cover (Pristine Pure White Paper Theme) */}
        <div style={{
          position: "absolute",
          top: "1.2rem",
          bottom: "1.2rem",
          left: "1.2rem",
          right: "50%",
          backgroundColor: "#ffffff",
          color: "#000000",
          borderRadius: "18px 0 0 18px",
          padding: "2.5rem 2rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          borderRight: "2px solid #000000",
          opacity: isClosed ? 0 : 1,
          transition: "opacity 0.5s ease"
        }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", letterSpacing: "0.25em", color: "#666666" }}>
            PORTFOLIO FOLIO 2026
          </span>
          <h3 style={{ fontFamily: "var(--font-nevera)", fontSize: "2rem", margin: "0.5rem 0", color: "#000000" }}>
            GOKUL RAJ V
          </h3>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "#333333" }}>
            UI/UX DESIGNER & FREELANCE DEVELOPER
          </p>
        </div>

        {/* Book Center Spine Hinge */}
        <div style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: isClosed ? "0px" : "50%",
          width: "10px",
          marginLeft: isClosed ? "0px" : "-5px",
          backgroundColor: "rgba(255,255,255,0.25)",
          zIndex: 45,
          boxShadow: "inset 0 0 12px rgba(0,0,0,0.6)",
          transition: "left 0.8s cubic-bezier(0.16, 1, 0.3, 1)"
        }}>
          {/* Hanging Bookmark Ribbon */}
          <div style={{
            position: "absolute",
            bottom: "-32px",
            left: "50%",
            transform: "translateX(-50%)",
            width: "14px",
            height: "48px",
            backgroundColor: "#ffffff",
            borderRadius: "0 0 4px 4px",
            boxShadow: "0 6px 15px rgba(0,0,0,0.4)"
          }} />
        </div>

        {/* ── CLOSED BACK COVER (Visible when currentLeaf === 5) ── */}
        {currentLeaf === 5 && (
          <div style={{
            position: "absolute",
            inset: "1.2rem",
            backgroundColor: "#000000",
            color: "#ffffff",
            borderRadius: "18px",
            padding: "2.5rem 2rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            border: "2px solid rgba(255,255,255,0.25)",
            boxShadow: "inset 0 0 50px rgba(255,255,255,0.03)",
            zIndex: 50
          }}>
            <div style={{ border: "1px solid rgba(255,255,255,0.3)", borderRadius: "100px", padding: "0.4rem 1.4rem", fontFamily: "var(--font-mono)", fontSize: "0.78rem", letterSpacing: "0.25em", color: "rgba(255,255,255,0.7)", marginBottom: "1.5rem" }}>
              HARDCOVER FINALE // BACK COVER
            </div>
            <h2 style={{ fontFamily: "var(--font-nevera)", fontSize: "clamp(2.5rem, 5vw, 4rem)", margin: "0 0 1rem 0", color: "#ffffff" }}>
              GOKUL RAJ V
            </h2>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "1.1rem", color: "rgba(255,255,255,0.75)", maxWidth: "40ch" }}>
              ENGINEERED EXPERIENCES // ALL RIGHTS RESERVED 2026
            </p>
          </div>
        )}

        {/* ── 3D HINGE PAGE LEAVES ── */}

        {/* LEAF 0: Front = Black Hardcover Title, Back = Pure White Identity & Mission */}
        <HingePageLeaf
          leafIndex={0}
          currentLeaf={currentLeaf}
          isClosed={isClosed}
          frontContent={
            <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", backgroundColor: "#000000", color: "#ffffff", padding: "2rem" }}>
              <div style={{ border: "1px solid rgba(255,255,255,0.4)", borderRadius: "100px", padding: "0.4rem 1.4rem", fontFamily: "var(--font-mono)", fontSize: "0.78rem", letterSpacing: "0.25em", color: "rgba(255,255,255,0.8)", marginBottom: "1.5rem" }}>
                HARDCOVER EDITION // NO. 001/2026
              </div>
              <h1 style={{ fontFamily: "var(--font-nevera)", fontSize: "clamp(3rem, 6vw, 5rem)", margin: "0 0 1rem 0", lineHeight: "0.92", color: "#ffffff" }}>
                GOKUL RAJ V
              </h1>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "1.15rem", color: "rgba(255,255,255,0.85)", maxWidth: "40ch", marginBottom: "2.5rem" }}>
                DIGITAL CRAFTSMAN & UI/UX ARCHITECT
              </p>
              <button
                onClick={() => jumpToLeaf(1)}
                style={{ backgroundColor: "#ffffff", color: "#000000", border: "none", borderRadius: "100px", padding: "0.9rem 2.4rem", fontFamily: "var(--font-mono)", fontWeight: "bold", fontSize: "0.85rem", letterSpacing: "0.15em", cursor: "pointer", boxShadow: "0 10px 25px rgba(255,255,255,0.2)" }}
              >
                OPEN BOOK ↵
              </button>
            </div>
          }
          backContent={
            <div>
              <span style={pageTagStyle}>01 // IDENTITY & MISSION</span>
              <h2 style={{ fontFamily: "var(--font-nevera)", fontSize: "2.5rem", color: "#000000", margin: "0 0 1rem 0", lineHeight: "1.05" }}>
                {HERO_IDENTITY.role}
              </h2>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", color: "#222222", lineHeight: "1.7", margin: 0 }}>
                {HERO_IDENTITY.mission}
              </p>
            </div>
          }
        />

        {/* LEAF 1: Front = Pure White Metrics & Stats, Back = Pure White Services Matrix */}
        <HingePageLeaf
          leafIndex={1}
          currentLeaf={currentLeaf}
          isClosed={isClosed}
          frontContent={
            <div>
              <span style={pageTagStyle}>PROVEN METRICS</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginTop: "1rem" }}>
                {STATS.map((s, i) => (
                  <div key={i} style={{ backgroundColor: "#f8f9fa", border: "1.5px solid #000000", borderRadius: "14px", padding: "1.2rem" }}>
                    <div style={{ fontFamily: "var(--font-nevera)", fontSize: "2.4rem", color: "#000000" }}>{s.value}</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "#444444", marginTop: "0.3rem" }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          }
          backContent={
            <div>
              <span style={pageTagStyle}>02 // CAPABILITIES MATRIX</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1rem" }}>
                {SERVICES.map((srv, i) => (
                  <div key={i} style={{ backgroundColor: "#f8f9fa", border: "1.5px solid #000000", borderRadius: "14px", padding: "1.1rem" }}>
                    <div style={{ fontSize: "1.5rem", marginBottom: "0.3rem", color: "#000000" }}>{srv.icon}</div>
                    <h4 style={{ fontFamily: "var(--font-nevera)", fontSize: "1.1rem", color: "#000000", margin: "0 0 0.4rem 0" }}>{srv.title}</h4>
                    <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "#333333", margin: 0 }}>{srv.items.join(" • ")}</p>
                  </div>
                ))}
              </div>
            </div>
          }
        />

        {/* LEAF 2: Front = Pure White Process Timeline, Back = Pure White Security & NDAs */}
        <HingePageLeaf
          leafIndex={2}
          currentLeaf={currentLeaf}
          isClosed={isClosed}
          frontContent={
            <div>
              <span style={pageTagStyle}>03 // CREATIVE WORKFLOW</span>
              <h3 style={{ fontFamily: "var(--font-nevera)", fontSize: "1.8rem", color: "#000000", margin: "0 0 1rem 0" }}>FROM VISION TO DEPLOYMENT</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                {PROCESS_STEPS.map((step, i) => (
                  <div key={i} style={{ backgroundColor: "#f8f9fa", border: "1.5px solid #000000", borderRadius: "12px", padding: "1rem" }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "#666666" }}>STEP {step.step}</span>
                    <h4 style={{ fontFamily: "var(--font-nevera)", fontSize: "1rem", color: "#000000", margin: "0.2rem 0 0.3rem 0" }}>{step.title}</h4>
                    <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "#444444", margin: 0 }}>{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          }
          backContent={
            <div>
              <span style={pageTagStyle}>🔒 04 // PRIVACY & NDAS</span>
              <h3 style={{ fontFamily: "var(--font-nevera)", fontSize: "1.8rem", color: "#000000", margin: "0 0 0.8rem 0" }}>
                {CLIENT_PRIVACY_NOTE.title}
              </h3>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.95rem", color: "#222222", lineHeight: "1.7", margin: 0 }}>
                {CLIENT_PRIVACY_NOTE.content}
              </p>
            </div>
          }
        />

        {/* LEAF 3: Front = Pure White Client Voices, Back = Pure White Back Cover & Contact */}
        <HingePageLeaf
          leafIndex={3}
          currentLeaf={currentLeaf}
          isClosed={isClosed}
          frontContent={
            <div>
              <span style={pageTagStyle}>05 // CLIENT VOICES</span>
              <div style={{ display: "flex", gap: "6px", margin: "0.6rem 0 1rem 0", flexWrap: "wrap" }}>
                {TESTIMONIALS.map((t, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveTestimonial(idx)}
                    style={{ backgroundColor: activeTestimonial === idx ? "#000000" : "rgba(0,0,0,0.05)", color: activeTestimonial === idx ? "#ffffff" : "#000000", border: "1px solid #000000", borderRadius: "100px", padding: "0.4rem 0.9rem", fontFamily: "var(--font-mono)", fontSize: "0.75rem", cursor: "pointer" }}
                  >
                    {t.author}
                  </button>
                ))}
              </div>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", fontStyle: "italic", color: "#000000", lineHeight: "1.6", margin: "0 0 1rem 0" }}>
                "{TESTIMONIALS[activeTestimonial].quote}"
              </p>
              <span style={{ fontFamily: "var(--font-nevera)", fontSize: "1rem", color: "#000000" }}>
                {TESTIMONIALS[activeTestimonial].author}
              </span>
            </div>
          }
          backContent={
            <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", backgroundColor: "#ffffff", color: "#000000", padding: "2rem" }}>
              <span style={pageTagStyle}>06 // NEXT STEPS</span>
              <h2 style={{ fontFamily: "var(--font-nevera)", fontSize: "clamp(2.2rem, 5vw, 4rem)", color: "#000000", margin: "0 0 1rem 0", lineHeight: "1" }}>
                {CONTACT_CTA.headline}
              </h2>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", color: "#333333", maxWidth: "40ch", marginBottom: "2rem" }}>
                {CONTACT_CTA.subtext}
              </p>
              <a
                href="/contact"
                style={{ backgroundColor: "#000000", color: "#ffffff", textDecoration: "none", borderRadius: "100px", padding: "0.9rem 2.4rem", fontFamily: "var(--font-mono)", fontWeight: "bold", fontSize: "0.88rem", letterSpacing: "0.15em", boxShadow: "0 10px 25px rgba(0,0,0,0.2)" }}
              >
                GET IN TOUCH →
              </a>
            </div>
          }
        />

        {/* Page Flip Navigation Buttons */}
        <button
          onClick={() => jumpToLeaf(Math.max(currentLeaf - 1, 0))}
          style={{
            position: "absolute",
            left: "-25px",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 60,
            backgroundColor: "#000000",
            color: "#ffffff",
            border: "2px solid #ffffff",
            borderRadius: "50%",
            width: "50px",
            height: "50px",
            cursor: "pointer",
            fontSize: "1.2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
            opacity: currentLeaf === 0 ? 0.3 : 1
          }}
        >
          ◄
        </button>

        <button
          onClick={() => jumpToLeaf(Math.min(currentLeaf + 1, leaves.length - 1))}
          style={{
            position: "absolute",
            right: "-25px",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 60,
            backgroundColor: "#000000",
            color: "#ffffff",
            border: "2px solid #ffffff",
            borderRadius: "50%",
            width: "50px",
            height: "50px",
            cursor: "pointer",
            fontSize: "1.2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
            opacity: currentLeaf === leaves.length - 1 ? 0.3 : 1
          }}
        >
          ►
        </button>
      </div>
    </div>
  );
}

// ─── 3D Hinge Page Leaf Component ──────────────────────────────────────────────
function HingePageLeaf({ leafIndex, currentLeaf, isClosed, frontContent, backContent }) {
  const isFlipped = leafIndex < currentLeaf;
  const targetRotation = isFlipped ? -180 : 0;

  const leafStyle = (isClosed && leafIndex === 0) ? {
    position: "absolute",
    inset: "1.2rem",
    transformOrigin: "left center",
    transformStyle: "preserve-3d",
    transform: "rotateY(0deg)",
    zIndex: 30,
    transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1)"
  } : {
    position: "absolute",
    top: "1.2rem",
    bottom: "1.2rem",
    right: "1.2rem",
    left: "50%",
    transformOrigin: "left center",
    transformStyle: "preserve-3d",
    transform: `rotateY(${targetRotation}deg)`,
    transition: "transform 0.85s cubic-bezier(0.645, 0.045, 0.355, 1.000), left 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
    zIndex: isFlipped ? leafIndex + 1 : 20 - leafIndex,
    willChange: "transform"
  };

  return (
    <div style={leafStyle}>
      {/* FRONT SIDE */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: (isClosed && leafIndex === 0) ? "#000000" : "#ffffff",
          color: (isClosed && leafIndex === 0) ? "#ffffff" : "#000000",
          borderRadius: (isClosed && leafIndex === 0) ? "18px" : "0 18px 18px 0",
          padding: "2.4rem 2rem",
          backfaceVisibility: "hidden",
          borderLeft: (isClosed && leafIndex === 0) ? "none" : "3px solid #000000",
          boxShadow: "inset -12px 0 25px rgba(0,0,0,0.06), 6px 0 20px rgba(0,0,0,0.15)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          overflow: "hidden",
          transition: "border-radius 0.8s ease"
        }}
      >
        {frontContent}
      </div>

      {/* BACK SIDE (Pristine Pure White Paper) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#ffffff",
          color: "#000000",
          borderRadius: "18px 0 0 18px",
          padding: "2.4rem 2rem",
          backfaceVisibility: "hidden",
          transform: "rotateY(180deg)",
          borderRight: "3px solid #000000",
          boxShadow: "inset 12px 0 25px rgba(0,0,0,0.08), -6px 0 20px rgba(0,0,0,0.15)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          overflow: "hidden"
        }}
      >
        {backContent}
      </div>
    </div>
  );
}

const pageHalfStyle = {
  backgroundColor: "#ffffff",
  color: "#000000",
  borderRadius: "14px",
  padding: "2.4rem 2rem",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center"
};

const pageTagStyle = {
  display: "inline-block",
  fontFamily: "var(--font-mono)",
  fontSize: "0.75rem",
  color: "#000000",
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  marginBottom: "1rem"
};

// ─── TiltStatBadge (Interactive Mouse 3D Parallax Badge) ─────────────────────
function TiltStatBadge({ value, label }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setTilt({ rx: -(y / (rect.height / 2)) * 10, ry: (x / (rect.width / 2)) * 10 });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        backdropFilter: "blur(12px)",
        border: "1.5px solid #000000",
        borderRadius: "18px",
        padding: "1.6rem",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: tilt.rx !== 0 ? "transform 0.1s ease-out" : "all 0.5s cubic-bezier(0.16, 1, 0.3, 1)"
      }}
    >
      <span style={{ fontFamily: "var(--font-nevera)", fontSize: "3rem", color: "#000000", lineHeight: "1" }}>
        {value}
      </span>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem", color: "#444444", letterSpacing: "0.1em", textTransform: "uppercase", marginTop: "0.4rem" }}>
        {label}
      </span>
    </div>
  );
}

const tagBadgeStyle = {
  display: "inline-block",
  fontFamily: "var(--font-mono)",
  fontSize: "0.8rem",
  color: "#000000",
  letterSpacing: "0.25em",
  textTransform: "uppercase",
  fontWeight: "600"
};

const floatingBadgeStyle = {
  backgroundColor: "rgba(255, 255, 255, 0.8)",
  backdropFilter: "blur(12px)",
  border: "1.5px solid #000000",
  borderRadius: "16px",
  padding: "1.5rem",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  boxShadow: "0 10px 25px rgba(0,0,0,0.06)"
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

        // Background transition: White (#ffffff) -> Pure Pitch Black (#000000) after exit portal flythrough (p = 5.6 -> 6.5)
        if (p > 5.4) {
          const bgProgress = Math.min(Math.max((p - 5.4) / 0.8, 0), 1.0);
          const colorVal = Math.round((1.0 - bgProgress) * 255);
          const hex = `#${colorVal.toString(16).padStart(2, '0')}${colorVal.toString(16).padStart(2, '0')}${colorVal.toString(16).padStart(2, '0')}`;
          
          document.documentElement.style.backgroundColor = hex;
          document.body.style.backgroundColor = hex;
        } else {
          document.documentElement.style.backgroundColor = "#ffffff";
          document.body.style.backgroundColor = "#ffffff";
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    // ── Wheel & Touch handlers: accumulate raw scroll target ──────────────
    let touchStartY = 0;

    const handleWheel = (e) => {
      targetRef.current += e.deltaY * 0.0012;
      if (targetRef.current < 0)    targetRef.current = 0;
      if (targetRef.current > 8.0)  targetRef.current = 8.0;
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
        if (targetRef.current > 8.0) targetRef.current = 8.0;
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

      {/* 3D Hardcover Interactive Portfolio Book */}
      <Interactive3DBook progressRef={progressRef} targetRef={targetRef} />
    </main>
  );
}
