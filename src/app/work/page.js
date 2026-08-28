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

// ─── Interactive3DBook (3D Hinge Page-Flipping Folio) ───
function Interactive3DBook({ progressRef, targetRef }) {
  const [currentLeaf, setCurrentLeaf] = useState(0);
  const [activeService, setActiveService] = useState(0);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const bookContainerRef = useRef(null);

  const leaves = [
    { id: "cover", label: "00 / COVER", targetP: 1.2 },
    { id: "overview", label: "01 / OVERVIEW", targetP: 2.1 },
    { id: "services", label: "02 / SERVICES", targetP: 3.0 },
    { id: "process", label: "03 / PROCESS", targetP: 3.9 },
    { id: "contact", label: "04 / CONTACT", targetP: 4.8 },
  ];

  // Sync scroll progress with entrance and page flip sequence
  useEffect(() => {
    let rafId;
    const tick = () => {
      if (bookContainerRef.current && progressRef.current !== undefined) {
        const p = progressRef.current;
        
        // 1. Entrance (p = 0.8 -> 1.3)
        const entrance = Math.min(Math.max((p - 0.8) / 0.5, 0), 1.0);
        const translateY = (1.0 - entrance) * 220;  // Entrance from bottom
        const spinY = (1.0 - entrance) * -180;
        const scale = 0.65 + entrance * 0.35;
        const opacity = entrance;

        bookContainerRef.current.style.opacity = String(opacity);
        bookContainerRef.current.style.pointerEvents = opacity > 0.2 ? "all" : "none";
        bookContainerRef.current.style.transform = `translate(0px, ${translateY}px) rotateY(${spinY}deg) scale(${scale})`;

        // 2. Leaf flip sequence (stops at last page: 04 Contact)
        if (p < 1.6) setCurrentLeaf(0);       // CLOSED FRONT COVER
        else if (p < 2.5) setCurrentLeaf(1);  // Open book & Flip Leaf 0 -> reveal 01 Overview
        else if (p < 3.4) setCurrentLeaf(2);  // Flip Leaf 1 -> reveal 02 Services
        else if (p < 4.3) setCurrentLeaf(3);  // Flip Leaf 2 -> reveal 03 Process & Privacy
        else setCurrentLeaf(4);               // Flip Leaf 3 -> reveal 04 Contact & Finale (LAST PAGE)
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

  const isClosed = currentLeaf === 0;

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
            PORTFOLIO // 2026
          </span>
          <h3 style={{ fontFamily: "var(--font-nevera)", fontSize: "2rem", margin: "0.5rem 0", color: "#000000" }}>
            GOKUL RAJ V
          </h3>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "#333333" }}>
            UI/UX DESIGNER & FREELANCE DEVELOPER
          </p>
        </div>

        {/* Inner Right Base Cover (Visible when all pages are flipped / Final Spread) */}
        <div style={{
          position: "absolute",
          top: "1.2rem",
          bottom: "1.2rem",
          left: "50%",
          right: "1.2rem",
          backgroundColor: "#ffffff",
          color: "#000000",
          borderRadius: "0 18px 18px 0",
          padding: "2.5rem 2rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          borderLeft: "2px solid #000000",
          opacity: isClosed ? 0 : 1,
          transition: "opacity 0.5s ease"
        }}>
          <div style={{ border: "1px solid #000000", borderRadius: "100px", padding: "0.35rem 1.2rem", fontFamily: "var(--font-mono)", fontSize: "0.75rem", letterSpacing: "0.2em", color: "#000000", marginBottom: "1.2rem" }}>
            FINALE // 2026
          </div>
          <h3 style={{ fontFamily: "var(--font-nevera)", fontSize: "2rem", margin: "0 0 0.6rem 0", color: "#000000" }}>
            LET&apos;S WORK TOGETHER
          </h3>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.92rem", color: "#444444", maxWidth: "32ch", lineHeight: "1.6", marginBottom: "1.5rem" }}>
            Available for custom web applications, CRM solutions, and full-stack engineering projects.
          </p>
          <a
            href="/contact"
            style={{
              backgroundColor: "#000000",
              color: "#ffffff",
              textDecoration: "none",
              borderRadius: "100px",
              padding: "0.75rem 2rem",
              fontFamily: "var(--font-mono)",
              fontWeight: "600",
              fontSize: "0.8rem",
              letterSpacing: "0.15em",
              boxShadow: "0 8px 20px rgba(0,0,0,0.15)"
            }}
          >
            START A PROJECT →
          </a>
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
              <div style={{ display: "flex", gap: "6px", margin: "0.5rem 0 0.8rem 0", flexWrap: "wrap" }}>
                {TESTIMONIALS.map((t, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveTestimonial(idx)}
                    style={{
                      backgroundColor: activeTestimonial === idx ? "#000000" : "rgba(0,0,0,0.05)",
                      color: activeTestimonial === idx ? "#ffffff" : "#000000",
                      border: "1.5px solid #000000",
                      borderRadius: "100px",
                      padding: "0.4rem 0.9rem",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.75rem",
                      cursor: "pointer",
                      fontWeight: activeTestimonial === idx ? "600" : "400",
                      transition: "all 0.2s ease"
                    }}
                  >
                    {t.author}
                  </button>
                ))}
              </div>

              <div style={{
                backgroundColor: "#f8f9fa",
                border: "1.5px solid #000000",
                borderRadius: "12px",
                padding: "0.8rem 1rem",
                margin: "0.3rem 0 0.7rem 0"
              }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", letterSpacing: "0.1em", color: "#555555", textTransform: "uppercase", marginBottom: "0.2rem" }}>
                  PROJECT SCOPE
                </div>
                <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.82rem", fontWeight: "600", color: "#000000", lineHeight: "1.3" }}>
                  {TESTIMONIALS[activeTestimonial].project}
                </div>
              </div>

              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", fontStyle: "italic", color: "#222222", lineHeight: "1.5", margin: "0 0 0.6rem 0" }}>
                "{TESTIMONIALS[activeTestimonial].quote}"
              </p>

              <div>
                <span style={{ fontFamily: "var(--font-nevera)", fontSize: "1.05rem", color: "#000000", display: "block" }}>
                  {TESTIMONIALS[activeTestimonial].author}
                </span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "#666666" }}>
                  {TESTIMONIALS[activeTestimonial].role}
                </span>
              </div>
            </div>
          }
          backContent={
            <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", backgroundColor: "#ffffff", color: "#000000", padding: "2rem" }}>
              <span style={pageTagStyle}>06 // NEXT STEPS</span>
              <h2 style={{ fontFamily: "var(--font-nevera)", fontSize: "clamp(2.2rem, 5vw, 3.8rem)", color: "#000000", margin: "0 0 0.8rem 0", lineHeight: "1" }}>
                {CONTACT_CTA.headline}
              </h2>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.95rem", color: "#333333", maxWidth: "38ch", marginBottom: "1.6rem" }}>
                {CONTACT_CTA.subtext}
              </p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
                <a
                  href="/contact"
                  style={{ backgroundColor: "#000000", color: "#ffffff", textDecoration: "none", borderRadius: "100px", padding: "0.8rem 2rem", fontFamily: "var(--font-mono)", fontWeight: "bold", fontSize: "0.82rem", letterSpacing: "0.15em", boxShadow: "0 10px 25px rgba(0,0,0,0.15)" }}
                >
                  GET IN TOUCH →
                </a>
              </div>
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

const pageTagStyle = {
  display: "inline-block",
  fontFamily: "var(--font-mono)",
  fontSize: "0.75rem",
  color: "#000000",
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  marginBottom: "1rem"
};

// ─── STAGE 2: Deep-Dive Architecture, Case Studies & Next Page Portals ─────────
function DeepDiveStage({ onBackToBook }) {
  const [activeClientIdx, setActiveClientIdx] = useState(0);
  
  // Interactive Simulator States
  const [cylinderCount, setCylinderCount] = useState(5);
  const [propertyFilter, setPropertyFilter] = useState("villa");
  const [blueprintCategory, setBlueprintCategory] = useState("erp");
  const [selectedFeatures, setSelectedFeatures] = useState(["billing", "stock", "crm"]);

  const toggleFeature = (feat) => {
    if (selectedFeatures.includes(feat)) {
      setSelectedFeatures(selectedFeatures.filter(f => f !== feat));
    } else {
      setSelectedFeatures([...selectedFeatures, feat]);
    }
  };

  const clientProjects = [
    {
      id: "ajith",
      client: "Ajith",
      domain: "Gas Distribution & Logistics",
      title: "Full Agency ERP, Warehouse & Billing Ecosystem",
      desc: "Built a customized web platform automating live cylinder inventory, empty return tracking, driver dispatch logs, and counter billing with instant receipt generation.",
      deliverables: ["Automated Counter Billing Engine", "Real-Time Warehouse Stock Ledger", "Customer Order & Refill CRM", "Tax & GST Invoice Generator"],
      tech: ["Next.js 16", "PostgreSQL", "Tailwind CSS", "PDF Generation", "Responsive Mobile Dashboards"]
    },
    {
      id: "mohanraj",
      client: "Mohanraj",
      domain: "Real Estate & Property Development",
      title: "Modern Real Estate Showcase & Lead Generation Portal",
      desc: "Designed and engineered an ultra-fast real estate platform featuring high-resolution property showcases, dynamic location filters, and automated inquiry routing.",
      deliverables: ["High-Speed Property Catalog", "Dynamic Filter & Search System", "Interactive Map & Location UI", "Direct Lead Capture Forms"],
      tech: ["Next.js App Router", "React 19", "GSAP Animations", "Image CDN Optimization", "SEO Structure"]
    },
    {
      id: "thiru",
      client: "Thiru Murugan",
      domain: "Personal Brand & Profile",
      title: "High-Impact Personal Portfolio Website",
      desc: "Created a bespoke, dark-aesthetic personal portfolio with fluid interactive micro-animations and typography designed to represent his career achievements.",
      deliverables: ["Custom Typography & Branding", "Fluid WebGL/CSS Transitions", "Interactive Project Cards", "Direct Contact Channel"],
      tech: ["React / Next.js", "Custom GLSL Shaders", "Fluid Motion", "Accessibility Standards"]
    }
  ];

  return (
    <div className={styles.deepDiveSection}>
      {/* Stage Header */}
      <div className={styles.stageHeader}>
        <span className={styles.stageTag}>STAGE 02 // ARCHITECTURE & CASE STUDIES</span>
        <h2 className={styles.stageTitle}>PROJECT DEEP DIVE</h2>
        <p className={styles.stageDesc}>
          Explore the exact system architectures, live mini-engines, and technical solutions built for my clients.
        </p>
      </div>

      {/* ── Client Case Study Interactive Showcase ── */}
      <div className={styles.caseStudyGrid}>
        {/* Left Column: Project Overview & Specs */}
        <div>
          <div className={styles.clientNav}>
            {clientProjects.map((cp, idx) => (
              <button
                key={cp.id}
                onClick={() => setActiveClientIdx(idx)}
                className={`${styles.clientNavBtn} ${activeClientIdx === idx ? styles.clientNavBtnActive : styles.clientNavBtnInactive}`}
              >
                {cp.client} ({cp.domain})
              </button>
            ))}
          </div>

          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", letterSpacing: "0.15em", color: "#666666", textTransform: "uppercase" }}>
            CLIENT // {clientProjects[activeClientIdx].client}
          </span>
          <h3 style={{ fontFamily: "var(--font-nevera)", fontSize: "2rem", color: "#000000", margin: "0.4rem 0 0.8rem 0" }}>
            {clientProjects[activeClientIdx].title}
          </h3>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.95rem", color: "#444444", lineHeight: "1.6", marginBottom: "1.5rem" }}>
            {clientProjects[activeClientIdx].desc}
          </p>

          <div style={{ marginBottom: "1.5rem" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", fontWeight: "600", letterSpacing: "0.1em", color: "#000000", display: "block", marginBottom: "0.6rem" }}>
              CORE DELIVERABLES:
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
              {clientProjects[activeClientIdx].deliverables.map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", fontFamily: "var(--font-sans)", fontSize: "0.82rem", color: "#222222" }}>
                  <span style={{ color: "#000000", fontWeight: "bold" }}>✔</span> {item}
                </div>
              ))}
            </div>
          </div>

          <div>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", fontWeight: "600", letterSpacing: "0.1em", color: "#000000", display: "block", marginBottom: "0.5rem" }}>
              TECHNOLOGY STACK:
            </span>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {clientProjects[activeClientIdx].tech.map((t, i) => (
                <span key={i} style={{ backgroundColor: "#000000", color: "#ffffff", borderRadius: "100px", padding: "0.25rem 0.8rem", fontFamily: "var(--font-mono)", fontSize: "0.72rem" }}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Interactive Mini-Engine Simulator */}
        <div className={styles.interactiveWidgetBox}>
          {activeClientIdx === 0 && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1.5px solid #000000", paddingBottom: "0.8rem", marginBottom: "1.2rem" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", fontWeight: "bold" }}>GAS AGENCY LIVE SIMULATOR</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "#22c55e", fontWeight: "bold" }}>● SYSTEM ONLINE</span>
              </div>

              {/* Warehouse Inventory Gauges */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px", marginBottom: "1.2rem" }}>
                <div style={{ backgroundColor: "#ffffff", border: "1px solid #000000", borderRadius: "10px", padding: "0.7rem", textAlign: "center" }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", color: "#666666" }}>FILLED STOCK</div>
                  <div style={{ fontFamily: "var(--font-nevera)", fontSize: "1.4rem", color: "#000000" }}>342 Units</div>
                </div>
                <div style={{ backgroundColor: "#ffffff", border: "1px solid #000000", borderRadius: "10px", padding: "0.7rem", textAlign: "center" }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", color: "#666666" }}>EMPTY RETURNS</div>
                  <div style={{ fontFamily: "var(--font-nevera)", fontSize: "1.4rem", color: "#000000" }}>88 Units</div>
                </div>
                <div style={{ backgroundColor: "#ffffff", border: "1px solid #000000", borderRadius: "10px", padding: "0.7rem", textAlign: "center" }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", color: "#666666" }}>DISPATCHED</div>
                  <div style={{ fontFamily: "var(--font-nevera)", fontSize: "1.4rem", color: "#000000" }}>120 Units</div>
                </div>
              </div>

              {/* Live Billing Counter Simulator */}
              <div style={{ backgroundColor: "#ffffff", border: "1px solid #000000", borderRadius: "12px", padding: "1rem" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "#444444", display: "block", marginBottom: "0.6rem" }}>
                  INTERACTIVE BILLING COUNTER:
                </span>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.8rem" }}>
                  <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", fontWeight: "600" }}>14.2kg Domestic Cylinder</span>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <button onClick={() => setCylinderCount(Math.max(1, cylinderCount - 1))} style={{ width: "26px", height: "26px", borderRadius: "50%", border: "1px solid #000000", background: "#f0f0f0", cursor: "pointer", fontWeight: "bold" }}>-</button>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.9rem", fontWeight: "bold" }}>{cylinderCount}</span>
                    <button onClick={() => setCylinderCount(cylinderCount + 1)} style={{ width: "26px", height: "26px", borderRadius: "50%", border: "1px solid #000000", background: "#f0f0f0", cursor: "pointer", fontWeight: "bold" }}>+</button>
                  </div>
                </div>

                <div style={{ borderTop: "1px dashed #ccc", paddingTop: "0.6rem", display: "flex", justifyContent: "space-between", fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>
                  <span>Calculated Total (incl. GST):</span>
                  <span style={{ fontWeight: "bold", color: "#000000" }}>₹{(cylinderCount * 850 * 1.05).toFixed(0)}</span>
                </div>
              </div>
            </div>
          )}

          {activeClientIdx === 1 && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1.5px solid #000000", paddingBottom: "0.8rem", marginBottom: "1.2rem" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", fontWeight: "bold" }}>REAL ESTATE LISTING SIMULATOR</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "#22c55e", fontWeight: "bold" }}>● SSR ACTIVE</span>
              </div>

              {/* Property Category Filter */}
              <div style={{ display: "flex", gap: "6px", marginBottom: "1rem" }}>
                {["villa", "commercial", "apartment"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setPropertyFilter(f)}
                    style={{
                      backgroundColor: propertyFilter === f ? "#000000" : "#ffffff",
                      color: propertyFilter === f ? "#ffffff" : "#000000",
                      border: "1px solid #000000",
                      borderRadius: "100px",
                      padding: "0.3rem 0.8rem",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.72rem",
                      cursor: "pointer",
                      textTransform: "uppercase"
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {/* Interactive Property Card */}
              <div style={{ backgroundColor: "#ffffff", border: "1px solid #000000", borderRadius: "14px", padding: "1.2rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                  <h4 style={{ fontFamily: "var(--font-nevera)", fontSize: "1.2rem", margin: 0 }}>
                    {propertyFilter === "villa" && "The Royal Palm Villa"}
                    {propertyFilter === "commercial" && "Apex Commercial Business Hub"}
                    {propertyFilter === "apartment" && "Skyline Horizon Residences"}
                  </h4>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", fontWeight: "bold", color: "#000000" }}>
                    {propertyFilter === "villa" && "₹2.4 Cr"}
                    {propertyFilter === "commercial" && "₹4.8 Cr"}
                    {propertyFilter === "apartment" && "₹85 Lakhs"}
                  </span>
                </div>
                <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", color: "#666666", margin: "0 0 0.8rem 0" }}>
                  {propertyFilter === "villa" && "4 BHK Luxury Estate • 4200 sq.ft • Private Pool & Garden"}
                  {propertyFilter === "commercial" && "Prime Highway Location • 8500 sq.ft • Dedicated Parking"}
                  {propertyFilter === "apartment" && "3 BHK High-rise • 1850 sq.ft • Panoramic City View"}
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #eee", paddingTop: "0.6rem" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "#888" }}>Status: Available</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "#000000", fontWeight: "bold" }}>Instant Lead Capture →</span>
                </div>
              </div>
            </div>
          )}

          {activeClientIdx === 2 && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1.5px solid #000000", paddingBottom: "0.8rem", marginBottom: "1.2rem" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", fontWeight: "bold" }}>PORTFOLIO DESIGN SYSTEM</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "#22c55e", fontWeight: "bold" }}>● 60 FPS MOTION</span>
              </div>

              <div style={{ backgroundColor: "#000000", color: "#ffffff", borderRadius: "14px", padding: "1.4rem", marginBottom: "1rem" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", letterSpacing: "0.2em", color: "rgba(255,255,255,0.7)" }}>
                  TYPOGRAPHY & CONTRAST
                </span>
                <h4 style={{ fontFamily: "var(--font-nevera)", fontSize: "1.6rem", margin: "0.4rem 0" }}>
                  BESPOKE DIGITAL IDENTITY
                </h4>
                <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.82rem", color: "rgba(255,255,255,0.8)", margin: 0 }}>
                  Engineered with high contrast monochrome aesthetics, fluid micro-interactions, and accessible layouts.
                </p>
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                <div style={{ flex: 1, backgroundColor: "#ffffff", border: "1px solid #000000", borderRadius: "10px", padding: "0.8rem", textAlign: "center" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "#666" }}>LIGHTHOUSE SCORE</span>
                  <div style={{ fontFamily: "var(--font-nevera)", fontSize: "1.3rem", color: "#000" }}>99 / 100</div>
                </div>
                <div style={{ flex: 1, backgroundColor: "#ffffff", border: "1px solid #000000", borderRadius: "10px", padding: "0.8rem", textAlign: "center" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "#666" }}>RESPONSIVENESS</span>
                  <div style={{ fontFamily: "var(--font-nevera)", fontSize: "1.3rem", color: "#000" }}>100% Mobile</div>
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: "1rem", textAlign: "center" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "#777" }}>
              Tailored specifically to client workflows and business objectives.
            </span>
          </div>
        </div>
      </div>

      {/* ── Interactive Project Estimator / Blueprint Builder ── */}
      <div style={{ backgroundColor: "#000000", color: "#ffffff", borderRadius: "24px", padding: "3rem 2.5rem", marginBottom: "4rem" }}>
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", letterSpacing: "0.2em", color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "100px", padding: "0.3rem 1rem", display: "inline-block", marginBottom: "1rem" }}>
            PROJECT ESTIMATOR // STEP INTO ACTION
          </span>
          <h3 style={{ fontFamily: "var(--font-nevera)", fontSize: "clamp(2rem, 5vw, 3.2rem)", margin: 0 }}>
            BUILD YOUR NEXT DIGITAL PLATFORM
          </h3>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.95rem", color: "rgba(255,255,255,0.75)", maxWidth: "50ch", margin: "0.8rem auto 0 auto" }}>
            Select your platform requirements to see an instant architecture breakdown.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", maxWidth: "900px", margin: "0 auto" }}>
          <div>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "rgba(255,255,255,0.8)", display: "block", marginBottom: "0.8rem" }}>
              1. SELECT SYSTEM TYPE:
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {[
                { id: "erp", label: "Agency CRM, Warehouse & Billing" },
                { id: "realestate", label: "Real Estate Portal & Lead System" },
                { id: "portfolio", label: "Custom Brand / Executive Portfolio" },
                { id: "saas", label: "Custom SaaS Web Application" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setBlueprintCategory(cat.id)}
                  style={{
                    backgroundColor: blueprintCategory === cat.id ? "#ffffff" : "rgba(255,255,255,0.08)",
                    color: blueprintCategory === cat.id ? "#000000" : "#ffffff",
                    border: "1px solid rgba(255,255,255,0.2)",
                    borderRadius: "12px",
                    padding: "0.8rem 1.2rem",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.82rem",
                    textAlign: "left",
                    cursor: "pointer",
                    transition: "all 0.2s ease"
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "rgba(255,255,255,0.8)", display: "block", marginBottom: "0.8rem" }}>
              2. SELECT KEY MODULES:
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              {[
                { id: "billing", label: "Automated Billing" },
                { id: "stock", label: "Stock / Inventory" },
                { id: "crm", label: "Customer CRM" },
                { id: "webgl", label: "3D & Micro-Motion" },
                { id: "auth", label: "Auth & Dashboards" },
                { id: "seo", label: "Full SEO Suite" },
              ].map((feat) => (
                <button
                  key={feat.id}
                  onClick={() => toggleFeature(feat.id)}
                  style={{
                    backgroundColor: selectedFeatures.includes(feat.id) ? "#ffffff" : "transparent",
                    color: selectedFeatures.includes(feat.id) ? "#000000" : "#ffffff",
                    border: "1px solid rgba(255,255,255,0.3)",
                    borderRadius: "10px",
                    padding: "0.7rem 0.8rem",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.75rem",
                    cursor: "pointer",
                    fontWeight: selectedFeatures.includes(feat.id) ? "bold" : "normal"
                  }}
                >
                  {selectedFeatures.includes(feat.id) ? "✔ " : "+ "}{feat.label}
                </button>
              ))}
            </div>

            <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
              <a
                href="/contact"
                style={{
                  backgroundColor: "#ffffff",
                  color: "#000000",
                  textDecoration: "none",
                  borderRadius: "100px",
                  padding: "0.85rem 2rem",
                  fontFamily: "var(--font-mono)",
                  fontWeight: "bold",
                  fontSize: "0.85rem",
                  letterSpacing: "0.1em",
                  display: "inline-block",
                  boxShadow: "0 10px 25px rgba(255,255,255,0.2)"
                }}
              >
                DISCUSS THIS BLUEPRINT WITH GOKUL →
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── Dimensional Portals to Next Pages ── */}
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <span className={styles.stageTag}>NAVIGATION MATRIX // NEXT DESTINATIONS</span>
        <h3 style={{ fontFamily: "var(--font-nevera)", fontSize: "2.8rem", margin: 0, color: "#000000" }}>
          EXPLORE THE UNIVERSE
        </h3>
      </div>

      <div className={styles.portalsGrid}>
        {/* Portal 1: ABOUT */}
        <a href="/about" className={styles.portalCard}>
          <div>
            <span className={styles.portalTag}>01 // ABOUT</span>
            <h4 style={{ fontFamily: "var(--font-nevera)", fontSize: "1.8rem", margin: "0 0 0.6rem 0" }}>
              LUNAR MONOLITH
            </h4>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "inherit", opacity: 0.8, lineHeight: "1.5", margin: 0 }}>
              Step into the 3D obsidian realm to explore my creative philosophy, craftsmanship journey, and technical worldview.
            </p>
          </div>
          <span className={styles.portalArrow}>ENTER ABOUT PAGE →</span>
        </a>

        {/* Portal 2: CONTACT */}
        <a href="/contact" className={styles.portalCard}>
          <div>
            <span className={styles.portalTag}>02 // CONTACT & AI VOICE</span>
            <h4 style={{ fontFamily: "var(--font-nevera)", fontSize: "1.8rem", margin: "0 0 0.6rem 0" }}>
              AI NEURAL BRAIN
            </h4>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "inherit", opacity: 0.8, lineHeight: "1.5", margin: 0 }}>
              Speak in real-time with my AI voice agent or book a project consultation directly to bring your digital vision to life.
            </p>
          </div>
          <span className={styles.portalArrow}>START CONVERSATION →</span>
        </a>

        {/* Portal 3: HOME */}
        <a href="/" className={styles.portalCard}>
          <div>
            <span className={styles.portalTag}>03 // HOME</span>
            <h4 style={{ fontFamily: "var(--font-nevera)", fontSize: "1.8rem", margin: "0 0 0.6rem 0" }}>
              GENESIS PORTAL
            </h4>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "inherit", opacity: 0.8, lineHeight: "1.5", margin: 0 }}>
              Return to the genesis gateway featuring interactive GPU particle DNA and monochromatic 3D choreography.
            </p>
          </div>
          <span className={styles.portalArrow}>RETURN HOME ↵</span>
        </a>
      </div>

      {/* Back to Top 3D Book Button */}
      <div style={{ textAlign: "center", marginTop: "4rem" }}>
        <button
          onClick={onBackToBook}
          style={{
            backgroundColor: "transparent",
            color: "#000000",
            border: "1.5px solid #000000",
            borderRadius: "100px",
            padding: "0.8rem 2.4rem",
            fontFamily: "var(--font-mono)",
            fontSize: "0.85rem",
            letterSpacing: "0.15em",
            fontWeight: "bold",
            cursor: "pointer",
            transition: "all 0.3s ease"
          }}
        >
          ▲ RETURN TO WORK OVERVIEW
        </button>
      </div>
    </div>
  );
}

export default function Work() {
  const pageRef      = useRef(null);
  const progressRef  = useRef(0);   // smoothed value — read by the 3D canvas every frame
  const targetRef    = useRef(0);   // raw accumulated scroll target
  const rafRef       = useRef(null);
  const [viewMode, setViewMode] = useState("book"); // "book" or "deepdive"

  useEffect(() => {
    // Force white background
    document.documentElement.style.backgroundColor = "#ffffff";
    document.body.style.backgroundColor = "#ffffff";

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

    if (viewMode === "book") {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    // ── Smooth damping loop ───────────────────────────────────────────────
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

        document.documentElement.style.backgroundColor = "#ffffff";
        document.body.style.backgroundColor = "#ffffff";
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    // ── Wheel & Touch handlers: accumulate raw scroll target ──────────────
    let touchStartY = 0;

    const handleWheel = (e) => {
      if (viewMode !== "book") return;
      targetRef.current += e.deltaY * 0.0012;
      if (targetRef.current < 0)    targetRef.current = 0;
      if (targetRef.current > 5.0)  targetRef.current = 5.0;
    };

    const handleTouchStart = (e) => {
      if (e.touches.length > 0) {
        touchStartY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e) => {
      if (viewMode !== "book") return;
      if (e.touches.length > 0) {
        const deltaY = touchStartY - e.touches[0].clientY;
        touchStartY = e.touches[0].clientY;
        targetRef.current += deltaY * 0.0025;
        if (targetRef.current < 0)   targetRef.current = 0;
        if (targetRef.current > 5.0) targetRef.current = 5.0;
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
  }, [viewMode]);

  return (
    <main className={styles.page} ref={pageRef} style={{ minHeight: "100vh", overflow: viewMode === "book" ? "hidden" : "visible" }}>
      {/* ── Mode Switcher HUD Floating at Top ── */}
      {/* ── Bottom Floating Mode Switcher Dock ── */}
      <div
        style={{
          position: "fixed",
          bottom: "1.8rem",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 100,
          display: "flex",
          alignItems: "center",
          gap: "6px",
          backgroundColor: "rgba(255, 255, 255, 0.94)",
          backdropFilter: "blur(16px)",
          border: "1.5px solid #000000",
          borderRadius: "100px",
          padding: "5px 6px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.12)"
        }}
      >
        <button
          onClick={() => {
            setViewMode("book");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          style={{
            backgroundColor: viewMode === "book" ? "#000000" : "transparent",
            color: viewMode === "book" ? "#ffffff" : "#000000",
            border: "none",
            borderRadius: "100px",
            padding: "8px 18px",
            fontFamily: "var(--font-mono)",
            fontSize: "0.75rem",
            letterSpacing: "0.08em",
            fontWeight: "600",
            cursor: "pointer",
            transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)"
          }}
        >
          OVERVIEW
        </button>
        <button
          onClick={() => {
            setViewMode("deepdive");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          style={{
            backgroundColor: viewMode === "deepdive" ? "#000000" : "transparent",
            color: viewMode === "deepdive" ? "#ffffff" : "#000000",
            border: "none",
            borderRadius: "100px",
            padding: "8px 18px",
            fontFamily: "var(--font-mono)",
            fontSize: "0.75rem",
            letterSpacing: "0.08em",
            fontWeight: "600",
            cursor: "pointer",
            transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)"
          }}
        >
          CASE STUDIES & HUBS
        </button>
      </div>

      {viewMode === "book" ? (
        <>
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
              <p className={styles.staticIndicator}>WHEEL / SCROLL TO EXPLORE WORK</p>
            </div>
          </div>

          {/* 3D WebGL Monochromatic Portal (In Front of Text) */}
          <AwwwardsCarousel progressRef={progressRef} />

          {/* 3D Hardcover Interactive Portfolio Book */}
          <Interactive3DBook progressRef={progressRef} targetRef={targetRef} />
        </>
      ) : (
        <DeepDiveStage
          onBackToBook={() => {
            setViewMode("book");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
    </main>
  );
}
