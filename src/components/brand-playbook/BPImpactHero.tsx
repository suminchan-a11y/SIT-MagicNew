import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPImpactHero — Full-bleed brand statement hero
 *
 * Source: Figma node 142:1166 (Magic file)
 * Size: 1512×868px
 *
 * Scroll reveal: "Built by industry," slides in from the left,
 * "made for impact" slides in from the right — they meet in the centre.
 * Triggered once the section enters the viewport (useInView).
 */

export default function BPImpactHero() {
  const isMobile = useIsMobile();

  /*
   * useInView watches the section container. Once 30% of it is visible,
   * both text animations fire. `once: false` means they replay when
   * scrolling back up through the section.
   */
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: false, amount: 0.3 });

  const textStyle: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans', sans-serif",
    fontWeight: 600,
    fontSize: "120px",
    lineHeight: "120px",
    letterSpacing: "-0.03em",
    color: "#FFFFFF",
    margin: 0,
  };

  /* ── Mobile layout ── */
  if (isMobile) {
    return (
      <section
        ref={ref}
        style={{
          position: "relative",
          width: "100%",
          height: "480px",
          overflow: "hidden",
        }}
      >
        {/* Background photo */}
        <img
          src="/images/brand-playbook/hero-impact.jpg"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center",
          }}
        />

        {/* Dark overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.20)",
          }}
        />

        {/* Text — fades up from below on mobile */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 24px",
            boxSizing: "border-box",
          }}
        >
          <motion.p
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontWeight: 600,
              fontSize: "56px",
              lineHeight: "56px",
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              margin: 0,
              textAlign: "center",
            }}
          >
            {"Built by industry, made for impact"}
          </motion.p>
        </div>
      </section>
    );
  }

  /* ── Desktop layout ── */
  return (
    <section
      ref={ref}
      style={{
        position: "relative",
        width: "100%",
        height: "868px",
        overflow: "hidden",
      }}
    >
      {/* Background photo — full bleed */}
      <img
        src="/images/brand-playbook/hero-impact.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center",
        }}
      />

      {/* 20% black overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.20)",
        }}
      />

      {/*
       * Text row — vertically centred, left and right anchored.
       * overflow:hidden on the parent clips the x-slide so text
       * doesn't cause a horizontal scrollbar during animation.
       */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 64px",
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        {/* "Built by industry," — slides up from just below centre */}
        <motion.p
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          style={{ ...textStyle, maxWidth: "470px" }}
        >
          {"Built by industry,"}
        </motion.p>

        {/* "made for impact" — slides up 0.15s after the left text */}
        <motion.p
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          style={{ ...textStyle, maxWidth: "488px", textAlign: "left" }}
        >
          {"made for impact"}
        </motion.p>
      </div>
    </section>
  );
}
