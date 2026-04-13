// U4IManifesto — Desktop: 1512×1434px / Mobile: from node 188:1549
// Figma node: 182:1478 (within 182:1477, Brand canvas)
//
// Desktop: 2-col layout
//   Left col  542px — "Our manifesto" label
//   Right col 832px — poem Part 1
// Mobile: single column, label above poem
//
// Parallax images (desktop only, from Figma 182:1478):
//   portrait  (182:1512) left:1057 top:36   341×257
//   vr group  (182:1510) left:252  top:164  341×257
//   campus    (182:1511) left:993  top:1013 341×257

import { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

const fontBase: React.CSSProperties = {
  fontFamily: "var(--font-sans), 'IBM Plex Sans', sans-serif",
};

const IMAGES = [
  { src: "/images/university-for-industry/hover-the-future.jpg", left: 1057, top: 36,   factor: 0.30 },
  { src: "/images/university-for-industry/hover-together.jpg",   left: 252,  top: 164,  factor: 0.25 },
  { src: "/images/university-for-industry/manifesto-campus.jpg", left: 993,  top: 1013, factor: 0.20 },
];

export default function U4IManifesto() {
  const isMobile = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const [offsets, setOffsets] = useState([0, 0, 0]);

  useEffect(() => {
    if (isMobile) return;
    const onScroll = () => {
      if (!sectionRef.current) return;
      const progress = -sectionRef.current.getBoundingClientRect().top;
      setOffsets(IMAGES.map((img) => progress * img.factor));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [isMobile]);

  // ── Mobile ────────────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#ffffff",
          padding: "64px 16px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <ManifestoPoemPart1 fontSize={15} lineHeight="26px" />
      </section>
    );
  }

  // ── Desktop ───────────────────────────────────────────────────────────────
  return (
    <section
      ref={sectionRef}
      style={{
        backgroundColor: "#ffffff",
        padding: "128px 64px",
        width: "100%",
        boxSizing: "border-box",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Parallax background images — behind text (zIndex 1) */}
      {IMAGES.map((img, i) => (
        <img
          key={i}
          src={img.src}
          alt=""
          style={{
            position: "absolute",
            left: img.left,
            top: img.top,
            width: 341,
            height: 257,
            objectFit: "cover",
            zIndex: 1,
            pointerEvents: "none",
            transform: `translateY(${offsets[i]}px)`,
            willChange: "transform",
          }}
        />
      ))}

      {/* Text content — above images (zIndex 2) */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          gap: 10,
          alignItems: "flex-start",
          position: "relative",
          zIndex: 2,
        }}
      >
        {/* Left column: 542px — empty spacer */}
        <div style={{ width: 542, flexShrink: 0 }} />

        {/* Right column: flex:1 (~832px) — poem Part 1 */}
        <div style={{ flex: 1 }}>
          <ManifestoPoemPart1 fontSize={48} lineHeight="64px" />
        </div>
      </div>
    </section>
  );
}

// ── Poem Part 1 ───────────────────────────────────────────────────────────────
function ManifestoPoemPart1({
  fontSize,
  lineHeight,
}: {
  fontSize: number;
  lineHeight: string;
}) {
  const para: React.CSSProperties = {
    ...fontBase,
    fontSize,
    lineHeight,
    fontWeight: 400,
    color: "#242424",
    margin: "0 0 32px",
    whiteSpace: "pre-line",
  };

  return (
    <div>
      <p style={para}>
        {`The future.\nIt is always changing.\nA path of endless challenges,\nWith possibilities in all directions.\nHow do we face it?`}
      </p>

      <p style={para}>
        <span style={{ color: "#DA291C", fontWeight: 700 }}>Together.</span>
        {`\nPartnering the best in industry,\nthe real world becomes our classroom;\nAs the world changes, we innovate.\nThrough every collaboration,\nVisionaries build; strategists execute.\nAnd every learner becomes a practitioner.`}
      </p>

      <p style={{ ...para, marginBottom: 0 }}>
        {`This is the Singapore Institute of Technology.\nWhere every lab, every project,\nis a launchpad.`}
      </p>
    </div>
  );
}
