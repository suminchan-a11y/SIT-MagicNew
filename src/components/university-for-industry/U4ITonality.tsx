// U4ITonality — Figma node 323:1611
//
// Two-column layout on black, 1512×800 frame.
//
// LEFT  (x:64, vertically centred — Figma y:258 in 800px frame):
//   7-item architecture nav list.
//   "Tonality" = active (full white). All others dimmed to 35% white.
//   Items: 24px / 500 / 44px line pitch (20px text + 24px gap).
//
// RIGHT:
//   Headline group (x:880, y:170): "Confident, Authentic, Forward-looking"
//   + sub-text "The voice in which we communicate our messaging."
//   Image (x:880, y:353): 362×278 portrait.
//
// Scroll animation (300vh wrapper → 200vh of scroll range):
//
//   Hold  (p 0 → 0.65) — everything fully visible from the moment section appears.
//     No entry animation — section is revealed by brand architecture exit.
//
//   Exit  (p 0.65 → 1.0)
//     Image rises −183px (goes behind text) + fades through first half of exit.
//     Right text drifts up −80px + fades from exitP 0.30.
//     Left list drifts up −80px + fades from exitP 0.55.

import { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

const SANS = "'IBM Plex Sans', sans-serif";

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}
function map(v: number, inLo: number, inHi: number, outLo: number, outHi: number) {
  return outLo + clamp((v - inLo) / (inHi - inLo), 0, 1) * (outHi - outLo);
}

const NAV_ITEMS = [
  "Tonality",
  "SIT Advantage",
  "Tagline",
  "Brand Positioning",
  "Proposition",
  "Purpose",
  "Vision",
];

export default function U4ITonality() {
  const isMobile = useIsMobile();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isMobile) return;
    const onScroll = () => {
      if (!wrapperRef.current) return;
      const rect      = wrapperRef.current.getBoundingClientRect();
      const scrollable = wrapperRef.current.offsetHeight - window.innerHeight;
      setProgress(clamp(-rect.top / scrollable, 0, 1));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isMobile]);

  const exitP = clamp((progress - 0.65) / 0.35, 0, 1);

  // ── Right text (headline + body) — fully visible, exits on scroll ─────────
  const rightOpacity = 1 - map(exitP, 0.30, 1.0, 0, 1);
  const rightY       = map(exitP, 0.30, 1.0, 0, -80);

  // ── Right image — fully visible, rises behind text on exit ───────────────
  const imgOpacity = 1 - exitP;
  const imgY       = map(exitP, 0, 0.55, 0, -183);

  // ── Left nav list — fully visible, drifts up on exit ─────────────────────
  const leftExitA = 1 - map(exitP, 0.50, 1.0, 0, 1);
  const leftY     = map(exitP, 0.50, 1.0, 0, -80);

  // ── Mobile ────────────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#000",
          padding: "64px 16px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <h2
          style={{
            fontFamily: SANS,
            fontSize: 28,
            fontWeight: 500,
            color: "#ffffff",
            margin: "0 0 12px",
            letterSpacing: "-0.02em",
          }}
        >
          Confident, Authentic, Forward-looking
        </h2>
        <p
          style={{
            fontFamily: SANS,
            fontSize: 15,
            lineHeight: "24px",
            color: "rgba(255,255,255,0.6)",
            margin: "0 0 32px",
          }}
        >
          The voice in which we communicate our messaging.
        </p>
        <img
          src="/images/university-for-industry/ba-portrait.jpg"
          alt=""
          style={{ width: "100%", objectFit: "cover", display: "block" }}
        />
      </section>
    );
  }

  // ── Desktop ───────────────────────────────────────────────────────────────
  return (
    <div ref={wrapperRef} style={{ height: "300vh", position: "relative" }}>
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
          backgroundColor: "#000",
        }}
      >
        {/* ── LEFT — nav list ───────────────────────────────────────────── */}
        {/* Figma y:258 of 800 → offset from centre = 258−400 = −142px      */}
        <div
          style={{
            position: "absolute",
            left: 64,
            top: "calc(50% - 142px)",
            width: 287,
            opacity: leftExitA,
            transform: `translateY(${leftY.toFixed(2)}px)`,
            willChange: "opacity, transform",
          }}
        >
          {NAV_ITEMS.map((label, i) => {
            const isActive = i === 0; // Tonality is the active topic
            return (
              <div
                key={label}
                style={{
                  fontFamily: SANS,
                  fontSize: 24,
                  fontWeight: 500,
                  lineHeight: "20px",
                  color: isActive ? "#ffffff" : "rgba(255,255,255,0.35)",
                  marginBottom: i < NAV_ITEMS.length - 1 ? 24 : 0,
                }}
              >
                {label}
              </div>
            );
          })}
        </div>

        {/* ── RIGHT — image (x:880, y:353 → offset from centre = −47px) ─── */}
        {/* zIndex:1 — text sits above so image passes behind on exit          */}
        <div
          style={{
            position: "absolute",
            left: 880,
            top: "calc(50% - 47px)",
            width: 362,
            height: 278,
            opacity: imgOpacity,
            transform: `translateY(${imgY.toFixed(2)}px)`,
            willChange: "opacity, transform",
            zIndex: 1,
          }}
        >
          <img
            src="/images/university-for-industry/ba-portrait.jpg"
            alt=""
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>

        {/* ── RIGHT — headline + body (x:880, y:170 → offset = −230px) ─── */}
        {/* zIndex:2 — image passes behind this block during exit             */}
        <div
          style={{
            position: "absolute",
            left: 880,
            top: "calc(50% - 230px)",
            width: 523,
            opacity: rightOpacity,
            transform: `translateY(${rightY.toFixed(2)}px)`,
            willChange: "opacity, transform",
            zIndex: 2,
          }}
        >
          <h2
            style={{
              fontFamily: SANS,
              fontSize: 48,
              lineHeight: "56px",
              fontWeight: 500,
              color: "#ffffff",
              margin: "0 0 16px",
              letterSpacing: "-0.02em",
              maxWidth: 464,
            }}
          >
            Confident, Authentic, Forward-looking
          </h2>
          <p
            style={{
              fontFamily: SANS,
              fontSize: 24,
              lineHeight: "34px",
              fontWeight: 400,
              color: "rgba(255,255,255,0.65)",
              margin: 0,
            }}
          >
            The voice in which we communicate our messaging.
          </p>
        </div>
      </div>
    </div>
  );
}
