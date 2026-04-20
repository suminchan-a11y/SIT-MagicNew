// U4IClosing — Desktop: 1512×817px / Mobile: same layout, scaled down
// Figma node: 182:1497 (within 182:1477, Brand canvas)
//
// White bg. Text + logo both anchored to bottom with 80px padding.
// Headline bottom-left, SIT logo bottom-right, aligned to same baseline.
//
// ── Scroll animation (desktop only, 150vh wrapper) ───────────────────────────
//
//   "The University"  0.00 → 0.40  rises from +80px, opacity 0→1
//   "for Industry"    0.08 → 0.48  same, staggered by 0.08
//   SIT logo          0.15 → 0.50  fades in (no translate)
//   0.50 → 1.00  everything holds — page ends on this pinned state

import { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

const SANS = "'IBM Plex Sans', sans-serif";

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

export default function U4IClosing() {
  const isMobile    = useIsMobile();
  const wrapperRef  = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isMobile) return;
    const onScroll = () => {
      if (!wrapperRef.current) return;
      const rect       = wrapperRef.current.getBoundingClientRect();
      const scrollable = wrapperRef.current.offsetHeight - window.innerHeight;
      setProgress(clamp(-rect.top / scrollable, 0, 1));
    };
    const zoomed = document.getElementById("zoomedContent");
    window.addEventListener("scroll", onScroll, { passive: true });
    zoomed?.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.getElementById("zoomedContent")?.removeEventListener("scroll", onScroll);
    };
  }, [isMobile]);

  // ── Phase progress ──────────────────────────────────────────────────────────
  const line1P = clamp(progress / 0.40, 0, 1);              // 0.00 → 0.40
  const line2P = clamp((progress - 0.08) / 0.40, 0, 1);     // 0.08 → 0.48
  const logoP  = clamp((progress - 0.15) / 0.35, 0, 1);     // 0.15 → 0.50

  // ── Mobile ──────────────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#ffffff",
          minHeight: 400,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          gap: "32px",
          padding: "64px 24px 80px",
          boxSizing: "border-box",
          width: "100%",
        }}
      >
        <div>
          <span style={{ fontFamily: SANS, fontSize: 44, lineHeight: "52px", fontWeight: 700, letterSpacing: "-0.03em", display: "block", color: "#1a1a1a" }}>The University</span>
          <span style={{ fontFamily: SANS, fontSize: 44, lineHeight: "52px", fontWeight: 700, letterSpacing: "-0.03em", display: "block", color: "#DA291C" }}>for Industry</span>
        </div>
        <img
          src="/images/brand-playbook/sit-logo.png"
          alt="Singapore Institute of Technology"
          style={{ width: 100, height: 46, objectFit: "contain", alignSelf: "flex-end" }}
        />
      </section>
    );
  }

  // ── Desktop — sticky scroll reveal ─────────────────────────────────────────
  const lineBase: React.CSSProperties = {
    fontFamily: SANS,
    fontSize: 140,
    lineHeight: "140px",
    fontWeight: 700,
    letterSpacing: "-0.03em",
    margin: 0,
    display: "block",
    willChange: "opacity, transform",
  };

  return (
    <div ref={wrapperRef} style={{ height: "150vh", position: "relative" }}>
      <div style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", backgroundColor: "#ffffff" }}>

        {/* ── Headline — bottom-left ─────────────────────────────────────── */}
        <div style={{ position: "absolute", bottom: 80, left: 64 }}>
          <span style={{
            ...lineBase,
            color: "#1a1a1a",
            opacity: line1P,
            transform: `translateY(${((1 - line1P) * 80).toFixed(2)}px)`,
          }}>
            The University
          </span>
          <span style={{
            ...lineBase,
            color: "#DA291C",
            opacity: line2P,
            transform: `translateY(${((1 - line2P) * 80).toFixed(2)}px)`,
          }}>
            for Industry
          </span>
        </div>

        {/* ── SIT logo — bottom-right ────────────────────────────────────── */}
        <img
          src="/images/brand-playbook/sit-logo.png"
          alt="Singapore Institute of Technology"
          style={{
            position: "absolute",
            bottom: 80,
            right: 64,
            width: 251,
            height: 116,
            objectFit: "contain",
            opacity: logoP,
            willChange: "opacity",
          }}
        />

      </div>
    </div>
  );
}
