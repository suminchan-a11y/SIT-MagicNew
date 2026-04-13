import React from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPHero — Brand Playbook opening hero
 *
 * Source: Figma node 142:1131 in Magic file (lLz7GdE0xaW5GFEN3JTlNj)
 */

export default function BPHero() {
  const isMobile = useIsMobile();

  /* ── Mobile layout ── */
  if (isMobile) {
    return (
      <section
        style={{
          fontFamily:      "'IBM Plex Sans', sans-serif",
          backgroundColor: "#FFFFFF",
          padding:         "32px 24px 48px",
          display:         "flex",
          flexDirection:   "column",
          gap:             "40px",
        }}
      >
        {/* Top row: label only */}
        <div>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, fontWeight: 400, color: "#8C8C8C", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Our Brand
          </span>
        </div>

        {/* Mobile headline */}
        <h1
          style={{
            margin:        0,
            fontFamily:    "'IBM Plex Sans', sans-serif",
            fontWeight:    600,
            fontSize:      "56px",
            lineHeight:    "58px",
            letterSpacing: "-0.03em",
          }}
        >
          <span style={{ color: "#232323" }}>{"Let's create impact, "}</span>
          <span style={{ color: "#DA291C" }}>{"together."}</span>
        </h1>
      </section>
    );
  }

  /* ── Desktop layout ── */
  return (
    <section
      style={{
        fontFamily:      "'IBM Plex Sans', sans-serif",
        backgroundColor: "#FFFFFF",
        maxWidth:        "1512px",
        margin:          "0 auto",
        padding:         "40px 64px 80px",
        display:         "flex",
        flexDirection:   "column",
        boxSizing:       "border-box",
        minHeight:       "727px",
      }}
    >
      {/* Top row: label only */}
      <div>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 400, color: "#8C8C8C", letterSpacing: "0.1em", textTransform: "uppercase" }}>
          Our Brand
        </span>
      </div>

      {/* Headline — pushed to the bottom of the section */}
      <h1
        style={{
          margin:        "auto 0 0 0",
          fontFamily:    "'IBM Plex Sans', sans-serif",
          fontWeight:    600,
          fontSize:      "180px",
          lineHeight:    "160px",
          letterSpacing: "-0.03em",
          maxWidth:      "962px",
        }}
      >
        <span style={{ color: "#232323" }}>{"Let's create impact, "}</span>
        <span style={{ color: "#DA291C" }}>{"together."}</span>
      </h1>
    </section>
  );
}
