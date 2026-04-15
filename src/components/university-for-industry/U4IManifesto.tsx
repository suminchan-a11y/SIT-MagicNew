// U4IManifesto
//
// Desktop: sticky scroll section — poem Part 1 stays centred in the viewport
// while three images orbit around it, rotating and drifting as the user scrolls.
//
// Wrapper is 300vh → 200vh of scroll drives the image animation.
//
// Image animation (progress 0 → 1):
//   hover-the-future.jpg  — upper-right,  rotates −6° → +14°, drifts  −50px Y
//   hover-together.jpg    — lower-left,   rotates +8° → −12°, drifts  +50px Y
//   manifesto-campus.jpg  — lower-right,  rotates +4° → −16°, drifts  −40px Y
//
// Mobile: single-column poem, no images.

import { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

const fontBase: React.CSSProperties = {
  fontFamily: "var(--font-sans), 'IBM Plex Sans', sans-serif",
};

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}
function map(v: number, inLo: number, inHi: number, outLo: number, outHi: number) {
  const t = clamp((v - inLo) / (inHi - inLo), 0, 1);
  return outLo + t * (outHi - outLo);
}

const IMG_W = 300;
const IMG_H = 225;

const IMAGES = [
  {
    src: "/images/university-for-industry/hover-the-future.jpg",
    pos: { top: 48, right: 48 } as React.CSSProperties,
    rotateStart: -6,  rotateEnd: 14,
    yStart: 0,        yEnd: -50,
  },
  {
    src: "/images/university-for-industry/hover-together.jpg",
    pos: { bottom: 60, left: 48 } as React.CSSProperties,
    rotateStart: 8,   rotateEnd: -12,
    yStart: 0,        yEnd: 50,
  },
  {
    src: "/images/university-for-industry/manifesto-campus.jpg",
    pos: { bottom: 60, right: 48 } as React.CSSProperties,
    rotateStart: 4,   rotateEnd: -16,
    yStart: 0,        yEnd: -40,
  },
];

export default function U4IManifesto() {
  const isMobile = useIsMobile();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isMobile) return;
    const onScroll = () => {
      if (!wrapperRef.current) return;
      const rect      = wrapperRef.current.getBoundingClientRect();
      const scrollable = wrapperRef.current.offsetHeight - window.innerHeight;
      const scrolled   = -rect.top;
      setProgress(clamp(scrolled / scrollable, 0, 1));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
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
    // 300vh wrapper — 200vh of scroll drives the image rotation
    <div ref={wrapperRef} style={{ height: "300vh", position: "relative" }}>
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
          backgroundColor: "#ffffff",
        }}
      >
        {/* ── Images — rotate and drift with scroll ──────────────────────── */}
        {IMAGES.map((img, i) => (
          <img
            key={i}
            src={img.src}
            alt=""
            style={{
              position: "absolute",
              ...img.pos,
              width: IMG_W,
              height: IMG_H,
              objectFit: "cover",
              transform: `translateY(${map(progress, 0, 1, img.yStart, img.yEnd).toFixed(2)}px) rotate(${map(progress, 0, 1, img.rotateStart, img.rotateEnd).toFixed(2)}deg)`,
              willChange: "transform",
              pointerEvents: "none",
            }}
          />
        ))}

        {/* ── Manifesto poem — pinned at centre of viewport ──────────────── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2,
          }}
        >
          <div
            style={{
              maxWidth: 640,
              width: "100%",
              padding: "0 24px",
              boxSizing: "border-box",
            }}
          >
            <ManifestoPoemPart1 fontSize={28} lineHeight="42px" />
          </div>
        </div>
      </div>
    </div>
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
