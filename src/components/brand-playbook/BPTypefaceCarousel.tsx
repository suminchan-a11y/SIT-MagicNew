import React, { useRef, useState } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPTypefaceCarousel — Two-slide character set carousel
 *
 * Slide 1 (IBM Plex Sans):   Figma node 160:578
 * Slide 2 (IBM Plex Mono):   Figma node 176:1074
 *
 * Desktop: a draggable spotlight circle sits over the character set.
 * The circle stays wherever the user drops it. Dragging anywhere
 * in the text area moves the circle by the same delta (grab-and-drag,
 * not click-to-teleport). The circle can reach the full section width
 * (no 64px padding constraint), while the letters keep their 64px margin.
 */

const SANS_TEXT = "AaBbCcDdEeFfGg\nHhIiJjKkLlMmNn\nOoPpQqRrSsTtUu\nVvWwXxYyZz012\n356789!@#$^";
const SPOTLIGHT_SIZE = 500; // px — square spotlight
const SPOTLIGHT_HALF = SPOTLIGHT_SIZE / 2;

interface Props {
  fontWeight: number;
  monoFontWeight: number;
  onTypefaceChange: (t: "sans" | "mono") => void;
  activeTypeface: "sans" | "mono";
}

/* ── Arrow icons ── */
const ChevronLeft = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ChevronRight = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function BPTypefaceCarousel({ fontWeight, monoFontWeight, onTypefaceChange, activeTypeface }: Props) {
  const isMobile = useIsMobile();
  const [hoverLeft, setHoverLeft]   = useState(false);
  const [hoverRight, setHoverRight] = useState(false);

  /* Spotlight cursor-follow state */
  const [circlePos, setCirclePos] = useState({ x: 756, y: 350 });
  const containerRef = useRef<HTMLDivElement>(null);

  const isFirst = activeTypeface === "sans";
  const isLast  = activeTypeface === "mono";

  const goLeft  = () => { if (!isFirst) onTypefaceChange("sans"); };
  const goRight = () => { if (!isLast)  onTypefaceChange("mono"); };

  /* Cursor-follow handler — position relative to the container */
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCirclePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  /* ── Shared: navigation arrows ── */
  const ArrowNav = () => (
    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "12px" }}>
      <span
        style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontWeight: 400,
          fontSize: "14px",
          lineHeight: "20px",
          color: "#8C8C8C",
          letterSpacing: "0.05em",
          marginRight: "8px",
        }}
      >
        {activeTypeface === "sans" ? "01" : "02"} / 02
      </span>

      <button
        onClick={goLeft}
        disabled={isFirst}
        aria-label="Previous typeface"
        onMouseEnter={() => setHoverLeft(true)}
        onMouseLeave={() => setHoverLeft(false)}
        style={{
          width: "48px", height: "48px",
          display: "flex", alignItems: "center", justifyContent: "center",
          borderRadius: "50%",
          border: `1px solid ${isFirst ? "#D1D0CC" : "#242424"}`,
          backgroundColor: hoverLeft && !isFirst ? "#242424" : "transparent",
          color: isFirst ? "#D1D0CC" : hoverLeft ? "#FFFFFF" : "#242424",
          cursor: isFirst ? "not-allowed" : "pointer",
          transition: "background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease",
          flexShrink: 0,
        }}
      >
        <ChevronLeft />
      </button>

      <button
        onClick={goRight}
        disabled={isLast}
        aria-label="Next typeface"
        onMouseEnter={() => setHoverRight(true)}
        onMouseLeave={() => setHoverRight(false)}
        style={{
          width: "48px", height: "48px",
          display: "flex", alignItems: "center", justifyContent: "center",
          borderRadius: "50%",
          border: `1px solid ${isLast ? "#D1D0CC" : "#242424"}`,
          backgroundColor: hoverRight && !isLast ? "#242424" : "transparent",
          color: isLast ? "#D1D0CC" : hoverRight ? "#FFFFFF" : "#242424",
          cursor: isLast ? "not-allowed" : "pointer",
          transition: "background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease",
          flexShrink: 0,
        }}
      >
        <ChevronRight />
      </button>
    </div>
  );

  /* ── Mobile layout — no spotlight ── */
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#F4F3EF",
          width: "100%",
          padding: "32px 24px 48px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "32px",
        }}
      >
        <p
          style={{
            fontFamily: activeTypeface === "sans" ? "'IBM Plex Sans', sans-serif" : "'IBM Plex Mono', monospace",
            fontWeight: activeTypeface === "sans" ? fontWeight : monoFontWeight,
            fontSize: "48px",
            lineHeight: "58px",
            letterSpacing: "-0.03em",
            margin: 0,
            width: "100%",
          }}
        >
          {activeTypeface === "sans" ? (
            <span style={{ color: "#242424" }}>{"AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz012356789!@#$^"}</span>
          ) : (
            <span style={{ color: "#242424" }}>{"AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz012356789@#$^"}</span>
          )}
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <ArrowNav />
        </div>
      </section>
    );
  }

  /* ── Desktop: shared content & text styles for both layers ── */
  const textContent = activeTypeface === "sans"
    ? SANS_TEXT
    : "AaBbCcDdEeFfG\ngHhIiJjKkLlMm\nNnOoPpQqRrSsT\ntUuVvWwXxYyZz\n012356789@#$^";

  const textStyle: React.CSSProperties = {
    fontFamily:    activeTypeface === "sans" ? "'IBM Plex Sans', sans-serif" : "'IBM Plex Mono', monospace",
    fontWeight:    activeTypeface === "sans" ? fontWeight : monoFontWeight,
    fontSize:      "175px",
    lineHeight:    "200px",
    letterSpacing: "-0.03em",
    margin:        0,
    width:         "100%",
    whiteSpace:    "pre-wrap",
  };

  return (
    <section
      style={{
        backgroundColor: "#F4F3EF",
        width:           "100%",
        paddingBottom:   "128px",
        boxSizing:       "border-box",
      }}
    >
      {/* Nav row — kept inside the 64px margins */}
      <div
        style={{
          paddingTop:   "40px",
          paddingBottom: "40px",
          paddingLeft:  "64px",
          paddingRight: "64px",
          display:      "flex",
          justifyContent: "flex-end",
        }}
      >
        <ArrowNav />
      </div>

      {/*
       * Cursor-follow container — full section width, no horizontal padding.
       * The 64px letter margin lives on the <p> elements inside.
       */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        style={{
          position: "relative",
          cursor:   "none",
        }}
      >
        {/* Base layer — dark text, 64px side padding */}
        <p style={{ ...textStyle, color: "#242424", paddingLeft: "64px", paddingRight: "64px" }}>
          {textContent}
        </p>

        {/*
         * Spotlight overlay — full width (no horizontal padding on the div).
         * clip-path circle clips both the dark fill and the light text.
         * The light <p> keeps 64px padding so letters align with the base layer.
         */}
        <div
          style={{
            position:      "absolute",
            inset:         0,
            clipPath:      `inset(${circlePos.y - SPOTLIGHT_HALF}px calc(100% - ${circlePos.x + SPOTLIGHT_HALF}px) calc(100% - ${circlePos.y + SPOTLIGHT_HALF}px) ${circlePos.x - SPOTLIGHT_HALF}px)`,
            pointerEvents: "none",
          }}
        >
          {/* Dark fill */}
          <div style={{ position: "absolute", inset: 0, backgroundColor: "#1A1A1A" }} />

          {/* Light text — same padding as base so it sits exactly on top */}
          <p
            style={{
              ...textStyle,
              color:        "#C0BCB8",
              paddingLeft:  "64px",
              paddingRight: "64px",
              position:     "relative", /* renders above dark fill */
            }}
          >
            {textContent}
          </p>
        </div>
      </div>
    </section>
  );
}
