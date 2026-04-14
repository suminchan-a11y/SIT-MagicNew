import React from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

const fontBase: React.CSSProperties = {
  fontFamily: "var(--font-sans), 'IBM Plex Sans', sans-serif",
};

export default function BPClosing() {
  const isMobile = useIsMobile();

  const fontSize   = isMobile ? 52 : 140;
  const lineHeight = isMobile ? "73px" : "140px";
  const paddingH   = isMobile ? 16 : 64;
  const minHeight  = isMobile ? 500 : 817;
  const logoW      = isMobile ? 126 : 251;
  const logoH      = isMobile ? 58 : 116;

  const lineStyle: React.CSSProperties = {
    ...fontBase,
    fontSize,
    lineHeight,
    fontWeight:    700,
    letterSpacing: "-0.03em",
    margin:        0,
    display:       "block",
  };

  return (
    <section
      style={{
        backgroundColor: "#ffffff",
        minHeight,
        display:        "flex",
        alignItems:     "flex-end",
        justifyContent: "space-between",
        padding:        `0 ${paddingH}px 80px`,
        boxSizing:      "border-box",
        width:          "100%",
      }}
    >
      {/* Headline — bottom-left */}
      <div>
        <span style={{ ...lineStyle, color: "#1a1a1a" }}>The University</span>
        <span style={{ ...lineStyle, color: "#1a1a1a" }}>for <span style={{ color: "#DA291C" }}>Industry</span></span>
      </div>

      {/* SIT logo — bottom-right, aligned to same baseline */}
      <img
        src="/images/brand-playbook/sit-logo.png"
        alt="Singapore Institute of Technology"
        style={{
          width:      logoW,
          height:     logoH,
          objectFit:  "contain",
          flexShrink: 0,
        }}
      />
    </section>
  );
}
