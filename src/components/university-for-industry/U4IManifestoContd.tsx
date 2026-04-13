// U4IManifestoContd — Desktop: 1512×1306px / Mobile: continuation of S2
// Figma node: 182:1483 (within 182:1477, Brand canvas)
//
// Desktop: 2-col layout
//   Left col  542px — empty spacer
//   Right col 832px — poem Part 2
// Mobile: single column, flows directly from S2 (no top padding)
//
// Parallax images (desktop only, from Figma 182:1483):
//   women/sticky (224:155)  left:312  top:-80  341×257  (bleeds above section — overflow visible)
//   desk         (188:1588) left:1073 top:974  341×257

import { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

const fontBase: React.CSSProperties = {
  fontFamily: "var(--font-sans), 'IBM Plex Sans', sans-serif",
};

const IMAGES = [
  { src: "/images/university-for-industry/manifesto-women.jpg", left: 312,  top: -80, factor: 0.30 },
  { src: "/images/university-for-industry/manifesto-desk.jpg",  left: 1073, top: 974, factor: 0.25 },
];

export default function U4IManifestoContd() {
  const isMobile = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const [offsets, setOffsets] = useState([0, 0]);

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
  // No top padding — S2 bottom padding already provides the gap
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#ffffff",
          padding: "0 16px 64px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <ManifestoPoemPart2 fontSize={15} lineHeight="26px" />
      </section>
    );
  }

  // ── Desktop: 1512×1306px ──────────────────────────────────────────────────
  // overflow:visible so the women image (top:-80) can bleed above into S2's whitespace
  return (
    <section
      ref={sectionRef}
      style={{
        backgroundColor: "#ffffff",
        padding: "128px 64px",
        width: "100%",
        boxSizing: "border-box",
        position: "relative",
        overflow: "visible",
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

        {/* Right column: flex:1 (~832px) — poem Part 2 */}
        <div style={{ flex: 1 }}>
          <ManifestoPoemPart2 fontSize={48} lineHeight="64px" />
        </div>
      </div>
    </section>
  );
}

// ── Poem Part 2 ───────────────────────────────────────────────────────────────
function ManifestoPoemPart2({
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
        {`We don't just study challenges.\nWe co-create solutions.\nAction-oriented. Market-tested.\nThis is where visionaries bring their ideas to life.`}
      </p>

      <p style={para}>
        {`We are the University for Industry.\nMoving forward at the cutting edge.\nWe put theories into action.\nAnd turn possibilities into reality.`}
      </p>

      <p style={{ ...para, marginBottom: 0 }}>
        {`The future. It is always changing,\nBut we don't just wait for it.\nWe chase it. Uniting industry trailblazers\nWith hands-on learners,\nWe are building a future we can call\nour own.\n`}
        <span style={{ color: "var(--text-brand)", fontWeight: 700 }}>
          Together.
        </span>
      </p>
    </div>
  );
}
