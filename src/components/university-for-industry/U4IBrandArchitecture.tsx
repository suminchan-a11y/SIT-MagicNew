// U4IBrandArchitecture
//
// 7 concentric squares, VISION at the core (innermost), TONALITY outermost.
// Each square has a label at its top border.
// On hover: a line grows OUT from the label, alternating LEFT and RIGHT.
// Content panels appear on the left or right side depending on direction.
//
// Line mechanic:
//   Left-going lines: scaleX grows from transformOrigin "right" → extends leftward
//   Right-going lines: scaleX grows from transformOrigin "left" → extends rightward
//   The label's solid background masks the line near center, making it appear
//   to emerge directly from the label text.
//
// Mobile: simple stacked list.

import { useState } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

// ── Content ───────────────────────────────────────────────────────────────────
// Ordered outermost → innermost. dir alternates so lines alternate left/right.
const ITEMS = [
  {
    id: "tonality",
    num: "07",
    label: "Tonality",
    size: 680,
    dir: "left" as const,
    headline: "Confident, Authentic, Forward-looking",
    accent: false,
  },
  {
    id: "advantage",
    num: "06",
    label: "Sit Advantage",
    size: 580,
    dir: "right" as const,
    headline: "Lifelong & Authentic Learning, Industry, Impact",
    accent: true,
  },
  {
    id: "tagline",
    num: "05",
    label: "Tagline",
    size: 480,
    dir: "left" as const,
    headline: "We create impact, together.",
    taglineAccent: "together." as const,
    accent: false,
  },
  {
    id: "positioning",
    num: "04",
    label: "Brand Positioning",
    size: 380,
    dir: "right" as const,
    headline: "Where future leaders create impact with industry",
    accent: true,
  },
  {
    id: "proposition",
    num: "03",
    label: "Proposition",
    size: 280,
    dir: "left" as const,
    headline: "The University for Industry",
    accent: false,
  },
  {
    id: "purpose",
    num: "02",
    label: "Purpose",
    size: 180,
    dir: "right" as const,
    headline: "To maximise the potential of our learners and to innovate with industry through applied learning, research and community.",
    accent: false,
  },
  {
    id: "vision",
    num: "01",
    label: "Vision",
    size: 80,
    dir: "left" as const,
    headline: "Be cemented as the 'University for Industry'",
    accent: false,
  },
] as const;

type Item = (typeof ITEMS)[number];

// ── Tokens ────────────────────────────────────────────────────────────────────
const BG       = "#080808";
const SANS     = "'IBM Plex Sans', sans-serif";
const MONO     = "'IBM Plex Mono', monospace";
const RED      = "#DA291C";
const RED_GLOW = "0 0 40px rgba(218,41,28,0.35)";
const DOT      = "radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px)";
const DOT_SZ   = "28px 28px";
const DIVIDER  = "rgba(255,255,255,0.07)";

const AREA        = 680;  // outermost square size (px)
const LINE_LENGTH = 700;  // how far each connector extends from the label (px)
// Section height = AREA + top/bottom breathing room
const SECTION_H   = AREA + 300;

// ── Component ─────────────────────────────────────────────────────────────────
export default function U4IBrandArchitecture() {
  const isMobile = useIsMobile();
  const [activeId, setActiveId] = useState<string | null>(null);

  const active = ITEMS.find((d) => d.id === activeId) ?? null;
  const leftItem  = active?.dir === "left"  ? active : null;
  const rightItem = active?.dir === "right" ? active : null;

  // ── Mobile ────────────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: BG,
          backgroundImage: DOT,
          backgroundSize: DOT_SZ,
          padding: "64px 16px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {[...ITEMS].reverse().map((item) => (
          <div
            key={item.id}
            style={{ borderTop: `1px solid ${DIVIDER}`, padding: "28px 0" }}
          >
            <div
              style={{
                fontFamily: MONO,
                fontSize: 10,
                letterSpacing: "0.12em",
                color: "#3a3a3a",
                marginBottom: 10,
              }}
            >
              {item.label}
            </div>
            <HeadlineText item={item} fontSize={18} lineHeight="26px" />
          </div>
        ))}
        <div style={{ borderTop: `1px solid ${DIVIDER}` }} />
      </section>
    );
  }

  // ── Desktop ───────────────────────────────────────────────────────────────
  return (
    <section
      style={{
        backgroundColor: BG,
        backgroundImage: DOT,
        backgroundSize: DOT_SZ,
        width: "100%",
        boxSizing: "border-box",
        position: "relative",
        height: SECTION_H,
        // Clips the long connector lines at the section boundary
        overflow: "hidden",
      }}
    >
      {/* Section identifier — top left */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 48,
          left: 64,
          fontFamily: MONO,
          fontSize: 11,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "#222",
          lineHeight: "18px",
          zIndex: 10,
        }}
      >
        OUR BRAND
        <br />
        ARCHITECTURE
      </div>

      {/* ── Concentric squares — centred in the section ─────────────────── */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: AREA,
          height: AREA,
          transform: "translate(-50%, -50%)",
        }}
      >
        {/* ── Connector lines — rendered FIRST so labels sit on top ──────── */}
        {ITEMS.map((item) => {
          const isActive = item.id === activeId;
          const isLeft   = item.dir === "left";

          return (
            <div
              key={`line-${item.id}`}
              aria-hidden="true"
              style={{
                position: "absolute",
                top: AREA / 2 - 0.5,
                height: 1,
                width: LINE_LENGTH,
                // Left-going: right edge anchored at centre, line extends left
                // Right-going: left edge anchored at centre, line extends right
                ...(isLeft
                  ? { right: AREA / 2 }
                  : { left:  AREA / 2 }),
                backgroundColor: "rgba(255,255,255,0.6)",
                transform: `scaleX(${isActive ? 1 : 0})`,
                transformOrigin: isLeft ? "right center" : "left center",
                transition: "transform 550ms cubic-bezier(0.4, 0, 0.2, 1)",
                pointerEvents: "none",
              }}
            />
          );
        })}

        {/* ── Squares — rendered AFTER lines so labels mask line centres ─── */}
        {ITEMS.map((item) => {
          const isActive  = item.id === activeId;
          const hasActive = activeId !== null;
          const offset    = (AREA - item.size) / 2;

          return (
            <div
              key={item.id}
              style={{
                position: "absolute",
                top: offset,
                left: offset,
                width: item.size,
                height: item.size,
                boxSizing: "border-box",
                border: `1px solid ${
                  isActive
                    ? "rgba(255,255,255,0.55)"
                    : hasActive
                    ? "rgba(255,255,255,0.04)"
                    : "rgba(255,255,255,0.1)"
                }`,
                backgroundColor: isActive ? "rgba(255,255,255,0.04)" : "transparent",
                transition: "border-color 180ms ease, background-color 180ms ease",
                pointerEvents: "none",
              }}
            >
              {/* Label — solid BG masks the line near centre. pointerEvents:auto overrides parent "none" */}
              <div
                onMouseEnter={() => setActiveId(item.id)}
                onMouseLeave={() => setActiveId(null)}
                style={{
                  position: "absolute",
                  top: 0,
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  backgroundColor: BG,
                  padding: "0 8px",
                  whiteSpace: "nowrap",
                  pointerEvents: "auto",
                  cursor: "default",
                }}
              >
                <span
                  style={{
                    fontFamily: SANS,
                    fontSize: 14,
                    fontWeight: 500,
                    letterSpacing: "-0.03em",
                    color: isActive
                      ? "rgba(255,255,255,1)"
                      : hasActive
                      ? "rgba(255,255,255,0.15)"
                      : "rgba(255,255,255,0.6)",
                    transition: "color 180ms ease",
                  }}
                >
                  {item.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Left content panel ───────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          left: 64,
          top: "50%",
          width: 260,
          transform: `translateY(-50%) translateX(${leftItem ? 0 : -16}px)`,
          opacity: leftItem ? 1 : 0,
          transition: "opacity 220ms ease, transform 220ms ease",
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        {leftItem && <ContentBlock item={leftItem} key={leftItem.id} />}
      </div>

      {/* ── Right content panel ──────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          right: 64,
          top: "50%",
          width: 260,
          transform: `translateY(-50%) translateX(${rightItem ? 0 : 16}px)`,
          opacity: rightItem ? 1 : 0,
          transition: "opacity 220ms ease, transform 220ms ease",
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        {rightItem && <ContentBlock item={rightItem} key={rightItem.id} />}
      </div>
    </section>
  );
}

// ── ContentBlock ──────────────────────────────────────────────────────────────
function ContentBlock({ item }: { item: Item }) {
  return (
    <div>
      {/* Label in red */}
      <div
        style={{
          fontFamily: MONO,
          fontSize: 11,
          letterSpacing: "0.12em",
          color: RED,
          textShadow: RED_GLOW,
          marginBottom: 16,
        }}
      >
        {item.label}
      </div>
      {/* Headline */}
      <HeadlineText
        item={item}
        fontSize={item.id === "tagline" ? 28 : 20}
        lineHeight={item.id === "tagline" ? "34px" : "30px"}
      />
    </div>
  );
}

// ── HeadlineText ──────────────────────────────────────────────────────────────
function HeadlineText({
  item,
  fontSize,
  lineHeight,
}: {
  item: Item;
  fontSize: number;
  lineHeight: string;
}) {
  const base: React.CSSProperties = {
    fontFamily: SANS,
    fontSize,
    lineHeight,
    fontWeight: 400,
    color: "#e8e8e8",
    margin: 0,
  };

  // Tagline: semibold, "together." in red
  if ("taglineAccent" in item && item.taglineAccent) {
    const accent = item.taglineAccent as string;
    const [before, after = ""] = item.headline.split(accent);
    return (
      <p style={{ ...base, fontWeight: 600, letterSpacing: "-0.01em" }}>
        {before}
        <span style={{ color: RED, textShadow: RED_GLOW }}>{accent}</span>
        {after}
      </p>
    );
  }

  return <p style={base}>{item.headline}</p>;
}
