import React from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPTypefaceSpecimen — Giant static typeface showcase
 *
 * Source: Figma node 160:565 (Magic file)
 * Size: 1512×821px
 *
 * Displays "Aa01" statically:
 *   A — IBM Plex Sans SemiBold, red  (#DA291C)
 *   a — IBM Plex Sans SemiBold, white (#FFFFFF)
 *   0 — IBM Plex Mono Regular,  red  (#DA291C)
 *   1 — IBM Plex Mono Regular,  white (#FFFFFF)
 *
 * The text node overflows the frame width — container clips with overflow:hidden.
 */

export default function BPTypefaceSpecimen() {
  const isMobile = useIsMobile();

  const chars = (fontSize: string, lineHeight: string) => (
    <span
      style={{
        fontSize,
        lineHeight,
        letterSpacing: "-0.03em",
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      {/* IBM Plex Sans — A red, a white */}
      <span style={{ color: "#DA291C", fontFamily: "'IBM Plex Sans', sans-serif", fontWeight: 600 }}>
        A
      </span>
      <span style={{ color: "#FFFFFF", fontFamily: "'IBM Plex Sans', sans-serif", fontWeight: 600 }}>
        a
      </span>

      {/* IBM Plex Mono — 0 red, 1 white */}
      <span style={{ color: "#DA291C", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 400 }}>
        0
      </span>
      <span style={{ color: "#FFFFFF", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 400 }}>
        1
      </span>
    </span>
  );

  /* ── Mobile ── */
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#000000",
          width: "100%",
          height: "260px",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: "40px",
          boxSizing: "border-box",
        }}
      >
        {chars("200px", "240px")}
      </section>
    );
  }

  /* ── Desktop ── */
  return (
    <section
      style={{
        backgroundColor: "#000000",
        width: "100%",
        height: "821px",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: "40px",
        boxSizing: "border-box",
      }}
    >
      {chars("686px", "823px")}
    </section>
  );
}
