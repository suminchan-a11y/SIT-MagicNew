import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPImpactHero — "The University for Industry" full-bleed hero
 *
 * Source: Figma node 243:579 (Magic file)
 * Size: 1512×868px
 *
 * Layout:
 *   - Background: hero-impact.jpg campus photo + 10% black overlay
 *   - "The\nUniversity" — absolute left:64 top:230, IBM Plex Sans SemiBold 140px
 *   - "for\nIndustry"   — absolute left:908 top:386, same font — diagonal stagger
 *   - Search bar        — absolute left:531 top:648, 450×56px translucent warm fill
 *
 * Both text blocks fade+slide up on scroll entry.
 */


export default function BPImpactHero() {
  const isMobile = useIsMobile();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: false, amount: 0.25 });

  const textStyle: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans', sans-serif",
    fontWeight: 600,
    fontSize: "120px",
    lineHeight: "90%",
    letterSpacing: "-0.03em",
    color: "#FFFFFF",
    margin: 0,
    position: "absolute",
    whiteSpace: "pre-line",
  };

  /* ── Mobile ── */
  if (isMobile) {
    return (
      <section
        ref={ref}
        style={{ position: "relative", width: "100%", height: "480px", overflow: "hidden" }}
      >
        <video
          autoPlay
          muted
          loop
          playsInline
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", transform: "scale(1.15)" }}
        >
          <source src="/images/brand-playbook/SIT_Punggol_Campus_Cinematic.mp4" type="video/mp4" />
        </video>
        <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.10)" }} />

        {/* Mobile: stacked centered text */}
        <motion.div
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 24px",
            boxSizing: "border-box",
          }}
        >
          <p
            style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontWeight: 600,
              fontSize: "56px",
              lineHeight: "90%",
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              margin: 0,
            }}
          >
            The University
          </p>
          <p
            style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontWeight: 600,
              fontSize: "56px",
              lineHeight: "90%",
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              margin: "8px 0 0 0",
              paddingLeft: "40px",
            }}
          >
            for Industry
          </p>
        </motion.div>
      </section>
    );
  }

  /* ── Desktop ── */
  return (
    <section
      ref={ref}
      style={{ position: "relative", width: "100%", height: "868px", overflow: "hidden" }}
    >
      {/* Background video — autoplay, muted, looped */}
      <video
        autoPlay
        muted
        loop
        playsInline
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", transform: "scale(1.15)" }}
      >
        <source src="/images/brand-playbook/SIT_Punggol_Campus_Cinematic.mp4" type="video/mp4" />
      </video>

      {/* 10% black overlay */}
      <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.10)" }} />

      {/*
       * "The University" — left-anchored, top-aligned to y:230
       * Width:628 forces "The" onto line 1 and "University" onto line 2
       */}
      <motion.p
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 48 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        style={{ ...textStyle, left: "64px", top: "230px", width: "628px" }}
      >
        {"The\nUniversity"}
      </motion.p>

      {/*
       * "for Industry" — right-side offset at x:908, staggered down to y:386
       * Creates a diagonal split across the frame
       */}
      <motion.p
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 48 }}
        transition={{ duration: 0.9, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        style={{ ...textStyle, right: "64px", top: "386px", width: "540px", textAlign: "right" }}
      >
        {"for\nIndustry"}
      </motion.p>


    </section>
  );
}
