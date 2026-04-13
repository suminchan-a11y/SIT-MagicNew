import React, { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPRotatingCube — Scroll-driven cube that snaps each face to face the viewer
 *
 * GEOMETRY: Standard 6-face CSS cube. half = size/2. Each face uses
 * rotateX/Y to orient its plane, then translateZ(half) to push it outward.
 *
 * SNAP PATH (6 states, 5 transitions):
 *
 *   State 0 — Bottom : rotateX(-90) rotateY(  0)  ← pure X tilt (Y=0, text readable)
 *   State 1 — Front  : rotateX(  0) rotateY(  0)  ← pure X un-tilt
 *   State 2 — Right  : rotateX(  0) rotateY( -90) ← pure Y spin
 *   State 3 — Back   : rotateX(  0) rotateY(-180) ← pure Y spin
 *   State 4 — Left   : rotateX(  0) rotateY(-270) ← pure Y spin
 *   State 5 — Top    : rotateX( 90) rotateY(-360) ← diagonal (Y completes
 *                        full revolution back to 0° ≡ -360°, X tips forward)
 *
 * Top and bottom text is only readable when Y ≡ 0° (mod 360°). Placing them
 * at states 0 and 5 (both at Y=0°/-360°) ensures text is upright on screen.
 * This is verified mathematically via 3D normal / "up-vector" composition.
 *
 * FONT: IBM Plex Sans 56 px / 75 px lh / -3% ls / white on #DA291C
 * PADDING: 40 px top-bottom, 24 px sides
 */

const FACES_CONTENT = [
  "We provide clear pathways to industry success.",
  "We groom learners to be leaders by showing how soft skills are applied with technical proficiency.",
  "We help industry solve for tomorrow while preparing learners for it.",
  "We help industry build the skills it needs, at scale.",
  "We continually drive change in industry and society.",
  "We show how education and innovation can lead to more sustainable outcomes.",
];

/* Each state brings one face perpendicular to the viewer */
const SNAP_STATES = [
  { x:  -90, y:    0 },  // Bottom (Y=0 → text readable)
  { x:    0, y:    0 },  // Front
  { x:    0, y:  -90 },  // Right
  { x:    0, y: -180 },  // Back
  { x:    0, y: -270 },  // Left
  { x:   90, y: -360 },  // Top   (Y=-360 ≡ 0° → text readable)
];

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

/* ─── One face ────────────────────────────────────────────────────────────── */

interface CubeFaceProps {
  text:      string;
  size:      number;
  transform: string;
}

function CubeFace({ text, size, transform }: CubeFaceProps) {
  return (
    <div
      style={{
        position:          "absolute",
        width:             `${size}px`,
        height:            `${size}px`,
        transform,
        backfaceVisibility: "hidden",
        backgroundColor:   "#DA291C",
        padding:           "40px 24px 0 24px",
        boxSizing:         "border-box",
        display:           "flex",
        alignItems:        "flex-start",
      }}
    >
      <p
        style={{
          fontFamily:    "'IBM Plex Sans', sans-serif",
          fontWeight:    600,
          fontSize:      "48px",
          lineHeight:    "52px",
          letterSpacing: "-0.03em",
          color:         "#FFFFFF",
          margin:        0,
        }}
      >
        {text}
      </p>
    </div>
  );
}

/* ─── Main component ──────────────────────────────────────────────────────── */

export default function BPRotatingCube() {
  const isMobile   = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const [xRot, setXRot] = useState(SNAP_STATES[0].x);
  const [yRot, setYRot] = useState(SNAP_STATES[0].y);

  useEffect(() => {
    const onScroll = () => {
      const section = sectionRef.current;
      if (!section) return;

      const rect      = section.getBoundingClientRect();
      const scrolled  = Math.max(0, -rect.top);
      const maxScroll = section.offsetHeight - window.innerHeight;
      if (maxScroll <= 0) return;

      const p          = Math.min(1, scrolled / maxScroll);        // 0 → 1
      const totalSteps = SNAP_STATES.length - 1;                   // 5
      const rawStep    = p * totalSteps;
      const stepIdx    = Math.min(totalSteps - 1, Math.floor(rawStep));
      const localP     = rawStep - stepIdx;
      const eased      = smoothStep(localP);

      const from = SNAP_STATES[stepIdx];
      const to   = SNAP_STATES[stepIdx + 1];

      setXRot(from.x + (to.x - from.x) * eased);
      setYRot(from.y + (to.y - from.y) * eased);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ── Mobile — vertical card stack ── */
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#FFFFFF",
          padding:         "64px 16px",
          boxSizing:       "border-box",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {FACES_CONTENT.map((text, i) => (
            <div
              key={i}
              style={{ backgroundColor: "#DA291C", padding: "32px 24px" }}
            >
              <p
                style={{
                  fontFamily:    "'IBM Plex Sans', sans-serif",
                  fontWeight:    600,
                  fontSize:      "28px",
                  lineHeight:    "36px",
                  letterSpacing: "-0.03em",
                  color:         "#FFFFFF",
                  margin:        0,
                }}
              >
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  /* ── Desktop ── */

  const size = 512; // 640 × 0.8 = 512 (20% smaller)
  const half = size / 2; // 256 px

  /*
   * Face transforms mapped to FACES_CONTENT order (matches SNAP_STATES order):
   *   [0] Bottom  → rotateX(90)  translateZ — shown at state 0
   *   [1] Front   → translateZ              — shown at state 1
   *   [2] Right   → rotateY(90)  translateZ — shown at state 2
   *   [3] Back    → rotateY(180) translateZ — shown at state 3
   *   [4] Left    → rotateY(-90) translateZ — shown at state 4
   *   [5] Top     → rotateX(-90) translateZ — shown at state 5
   */
  const faceTransforms = [
    `rotateX(90deg) translateZ(${half}px)`,    // Bottom
    `translateZ(${half}px)`,                   // Front
    `rotateY(90deg) translateZ(${half}px)`,    // Right
    `rotateY(180deg) translateZ(${half}px)`,   // Back
    `rotateY(-90deg) translateZ(${half}px)`,   // Left
    `rotateX(-90deg) translateZ(${half}px)`,   // Top
  ];

  return (
    /*
     * 700 vh outer section — 600 vh of effective scroll travel after the
     * 100 vh sticky viewport is subtracted. 5 transitions × 120 vh each.
     */
    <section
      ref={sectionRef}
      style={{ height: "700vh" }}
    >
      <div
        style={{
          position:        "sticky",
          top:             0,
          height:          "100vh",
          backgroundColor: "#000000",
          display:         "flex",
          alignItems:      "center",
          justifyContent:  "center",
          overflow:        "hidden",
        }}
      >
        {/* Perspective — 1920 px ≈ 3× cube size for realistic foreshortening */}
        <div
          style={{
            perspective:       "1536px",
            perspectiveOrigin: "50% 50%",
            width:             `${size}px`,
            height:            `${size}px`,
          }}
        >
          <div
            style={{
              width:          `${size}px`,
              height:         `${size}px`,
              position:       "relative",
              transformStyle: "preserve-3d",
              transform:      `rotateX(${xRot}deg) rotateY(${yRot}deg)`,
              /*
               * 0.25 s ease-out smooths the per-frame state updates so the
               * cube "eases into" each snap position rather than jumping.
               */
              transition:     "transform 0.25s ease-out",
            }}
          >
            {FACES_CONTENT.map((text, i) => (
              <CubeFace
                key={i}
                text={text}
                size={size}
                transform={faceTransforms[i]}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
