// U4IBrandArchitecture — v2 (Figma node 323:1541)
//
// Black section. "Our Brand Architecture" is pinned at centre.
// Five photos are scattered around it, matching Figma layout exactly.
//
// Scroll animation (300vh wrapper → 200vh of actual scroll):
//
//   Entry  (progress 0 → 0.35)
//     Headline drifts up 40px + fades in.
//     Each image bursts from the headline's centre to its Figma position.
//     Images stagger by 0.03 each so they don't all land simultaneously.
//
//   Hold   (progress 0.35 → 0.65)
//     Everything at rest.
//
//   Exit   (progress 0.55 → 1.0)
//     Images drift straight up 350px + fade out.
//     Headline drifts up 200px + fades out simultaneously.
//
// Image positions use:
//   left: calc(50% + {img_cx − 756}px − {w/2}px)
//   top:  calc(50% + {img_cy − 400}px − {h/2}px)
// which keeps them centred relative to the Figma frame centre (756, 400).
//
// Mobile: headline + 2-column image grid, no animation.

import { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

const SANS = "'IBM Plex Sans', sans-serif";

// Figma frame: 1512 × 800 px. Centre = (756, 400).
const FCX = 756;
const FCY = 400;

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

// ── Image positions (exactly from Figma) ──────────────────────────────────────
// Each entry: Figma x/y = top-left corner, w/h = size
const IMAGES = [
  // top-left — classroom group
  { src: "/images/university-for-industry/ba-classroom.jpg", figX: 218,  figY: 82,  figW: 283, figH: 216 },
  // top-right — industry meeting
  { src: "/images/university-for-industry/ba-industry.jpg",  figX: 1079, figY: 51,  figW: 323, figH: 247 },
  // bottom-left — portrait
  { src: "/images/university-for-industry/ba-portrait.jpg",  figX: 134,  figY: 527, figW: 225, figH: 172 },
  // bottom-right — two people
  { src: "/images/university-for-industry/ba-together.jpg",  figX: 1154, figY: 527, figW: 225, figH: 172 },
  // bottom-centre — factory workers
  { src: "/images/university-for-industry/ba-factory.jpg",   figX: 634,  figY: 613, figW: 245, figH: 187 },
] as const;

export default function U4IBrandArchitecture() {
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

  // Global phase progress
  const entryP = clamp(progress / 0.35, 0, 1);
  const exitP  = clamp((progress - 0.55) / 0.45, 0, 1);  // exit starts earlier

  // Headline — floats up and fades out with images on exit
  const headlineOpacity = entryP * (1 - exitP);
  const headlineY       = (1 - entryP) * 40 + exitP * -200;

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
            fontSize: 32,
            fontWeight: 600,
            color: "#ffffff",
            margin: "0 0 40px",
            letterSpacing: "-0.02em",
          }}
        >
          Our Brand Architecture
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
          }}
        >
          {IMAGES.map((img, i) => (
            <img
              key={i}
              src={img.src}
              alt=""
              style={{
                width: "100%",
                aspectRatio: `${img.figW} / ${img.figH}`,
                objectFit: "cover",
              }}
            />
          ))}
        </div>
      </section>
    );
  }

  // ── Desktop ───────────────────────────────────────────────────────────────
  return (
    // 200vh wrapper — 100vh of scroll drives the animation
    <div ref={wrapperRef} style={{ height: "200vh", position: "relative" }}>
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
          backgroundColor: "#000",
        }}
      >
        {/* ── Images ────────────────────────────────────────────────────── */}
        {IMAGES.map((img, i) => {
          // Image centre in Figma frame
          const cx = img.figX + img.figW / 2;
          const cy = img.figY + img.figH / 2;
          // Offset from Figma frame centre
          const dx = cx - FCX;
          const dy = cy - FCY;

          // ── Entry: burst from centre ────────────────────────────────── //
          const stagger  = i * 0.03;
          const imgEntry = clamp((progress - stagger) / 0.35, 0, 1);

          const tX_entry    = (1 - imgEntry) * (-dx);
          const tY_entry    = (1 - imgEntry) * (-dy);
          const entryScale  = 0.15 + imgEntry * 0.85;   // 0.15 → 1.0
          const entryAlpha  = imgEntry;

          // ── Exit: straight upward float + fade ─────────────────────── //
          const driftUp   = exitP * -350;   // all images rise 350px upward together
          const exitAlpha = 1 - exitP;

          // ── Combined ────────────────────────────────────────────────── //
          const translateX = tX_entry;
          const translateY = tY_entry + driftUp;
          const scale      = entryScale;
          const opacity    = entryAlpha * exitAlpha;

          return (
            <img
              key={img.src}
              src={img.src}
              alt=""
              style={{
                position: "absolute",
                // Centred-relative positioning — images sit exactly where Figma places them
                left: `calc(50% + ${dx}px - ${img.figW / 2}px)`,
                top:  `calc(50% + ${dy}px - ${img.figH / 2}px)`,
                width: img.figW,
                height: img.figH,
                objectFit: "cover",
                transform: `translateX(${translateX.toFixed(2)}px) translateY(${translateY.toFixed(2)}px) scale(${scale.toFixed(4)})`,
                opacity,
                willChange: "transform, opacity",
                pointerEvents: "none",
              }}
            />
          );
        })}

        {/* ── Headline ──────────────────────────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10,
            pointerEvents: "none",
          }}
        >
          <h2
            style={{
              fontFamily: SANS,
              fontSize: 56,
              fontWeight: 600,
              color: "#ffffff",
              margin: 0,
              letterSpacing: "-0.02em",
              textAlign: "center",
              opacity: headlineOpacity,
              transform: `translateY(${headlineY.toFixed(2)}px)`,
              willChange: "opacity, transform",
            }}
          >
            Our Brand Architecture
          </h2>
        </div>
      </div>
    </div>
  );
}
