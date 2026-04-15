// U4IArchAndTonality — Brand Architecture → Tonality → SIT Advantage → Tagline → Brand Positioning → Proposition → Purpose → Vision
//
// Scroll state uses `scrolledVh` = -rect.top * 100 / window.innerHeight (CSS vh units scrolled).
// 1 unit = 1 CSS vh = 1% of viewport height.  All phase thresholds are in these same CSS vh units.
// Adding new sections: never change existing numbers — just increase wrapper height and append.
//
// ── Timeline (CSS vh units) ───────────────────────────────────────────────────
//
//   Each section gets +60vh hold before its exit — added uniformly so transitions
//   feel deliberate. Thresholds cascade forward from Ton onward.
//
//   BA entry       0   → 128   BA images burst from centre
//   BA hold        128 → 224
//   BA exit        224 → 352   rotate outward + fly 800px up
//   Ton entry      248 → 376   trails BA by 24vh, rises from 500px
//   Ton hold       376 → 500   (+60 pause)
//   Ton exit       500 → 588   drifts up, fades
//   SA entry       588 → 668   starts only after Ton fully gone
//   SA hold        668 → 784   (+60 pause)
//   SA exit        784 → 824
//   Tag entry      824 → 864   all 3 lines as one group
//   Tag hold       864 → 924   (+60 pause)
//   Tag exit       924 → 948   group drifts up and fades
//   BP entry       948 → 1018  text + image as one group, no overlap
//   BP hold        1018 → 1138 (+60 pause)
//   BP exit        1138 → 1188 group drifts up and fades
//   Prop entry     1188 → 1258 text + video as one group, no overlap
//   Prop hold      1258 → 1378 (+60 pause)
//   Prop exit      1378 → 1428 group drifts up and fades
//   Purpose entry  1428 → 1498 24px paragraph, 4 lines
//   Purpose hold   1498 → 1618 (+60 pause)
//   Purpose exit   1618 → 1668 drifts up and fades
//   Vision entry   1678 → 1748 headline + body copy, no exit (scrolls to footer)
//   Vision hold    1748 → end
//
//   Wrapper: 1900vh  (scrollable = 1800 CSS vh, vision entry completes at 1748)
//
// ── Nav label colours ──────────────────────────────────────────────────────────
//   Active = #DA291C. Switches to next topic at the midpoint of its entry phase.
//
// ── Positions (Figma frame 1512×800, centre = 756×400) ───────────────────────
//   Left nav:  x:64,  top:calc(50% − 142px)
//   Ton group: x:880, top:calc(50% − 230px)  522px wide
//   SA text:   x:880, top:calc(50% − 248px)  553px wide
//   SA image:  x:880, top:calc(50% − 34px)   553×281
//   Tagline:   x:880, top:calc(50% − 126px)  (3 × 84px block, centred)
//   BP group:   x:880, top:calc(50% − 211px)  576px wide  (text 112 + 24 gap + image 286 = 422px)
//   Prop group: x:880, top:calc(50% − 183px)  576px wide  (text 56 + 24 gap + video 286 = 366px)

import { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

const SANS = "'IBM Plex Sans', sans-serif";

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}
function map(v: number, inLo: number, inHi: number, outLo: number, outHi: number) {
  return outLo + clamp((v - inLo) / (inHi - inLo), 0, 1) * (outHi - outLo);
}

const FCX = 756;
const FCY = 400;

const BA_IMAGES = [
  { src: "/images/university-for-industry/ba-classroom.jpg", figX: 218,  figY: 82,  figW: 283, figH: 216 },
  { src: "/images/university-for-industry/ba-industry.jpg",  figX: 1079, figY: 51,  figW: 323, figH: 247 },
  { src: "/images/university-for-industry/ba-portrait.jpg",  figX: 134,  figY: 527, figW: 225, figH: 172 },
  { src: "/images/university-for-industry/ba-together.jpg",  figX: 1154, figY: 527, figW: 225, figH: 172 },
  { src: "/images/university-for-industry/ba-factory.jpg",   figX: 634,  figY: 613, figW: 245, figH: 187 },
] as const;

const NAV_ITEMS = [
  "Tonality",
  "SIT Advantage",
  "Tagline",
  "Brand Positioning",
  "Proposition",
  "Purpose",
  "Vision",
];

const RED       = "#DA291C";
const DIM_WHITE = "rgba(255,255,255,0.35)";

export default function U4IArchAndTonality() {
  const isMobile   = useIsMobile();
  const wrapperRef = useRef<HTMLDivElement>(null);
  // scrolled: CSS vh units scrolled into this section (1 unit = 1% of viewport height)
  const [scrolled, setScrolled] = useState(0);

  useEffect(() => {
    if (isMobile) return;
    const onScroll = () => {
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      // Multiply by 100 so scrolled is in CSS vh units, matching all threshold values
      setScrolled(Math.max(0, -rect.top * 100 / window.innerHeight));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isMobile]);

  // ── Phase drivers (all thresholds in CSS vh units) ──────────────────────────

  // Brand Architecture
  const baEntryP  = clamp(scrolled / 128, 0, 1);
  const baExitP   = clamp((scrolled - 224) / 128, 0, 1);   // 224 → 352

  // Tonality  (starts 24vh into BA exit — spatial separation prevents overlap)
  const tonEntryP = clamp((scrolled - 248) / 128, 0, 1);   // 248 → 376
  const tonExitP  = clamp((scrolled - 500) / 88,  0, 1);   // 500 → 588 (+60 hold)

  // SIT Advantage  (starts only after Ton fully gone at 588)
  const saEntryP  = clamp((scrolled - 588) / 80,  0, 1);   // 588 → 668
  const saExitP   = clamp((scrolled - 784) / 40,  0, 1);   // 784 → 824 (+60 hold)

  // Tagline — all 3 lines rise together as one group, then exit together
  const tagEntryP = clamp((scrolled - 824) / 40,  0, 1);   // 824 → 864
  const tagExitP  = clamp((scrolled - 924) / 24,  0, 1);   // 924 → 948 (+60 hold)

  // Brand Positioning (starts after tag fully gone at 948)
  const bpEntryP  = clamp((scrolled - 948)  / 70,  0, 1);  // 948  → 1018
  const bpExitP   = clamp((scrolled - 1138) / 50,  0, 1);  // 1138 → 1188 (+60 hold)

  // Proposition (starts after BP fully gone at 1188)
  const propEntryP = clamp((scrolled - 1188) / 70,  0, 1); // 1188 → 1258
  const propExitP  = clamp((scrolled - 1378) / 50,  0, 1); // 1378 → 1428 (+60 hold)

  // Purpose (starts after Prop fully gone at 1428)
  const purposeEntryP = clamp((scrolled - 1428) / 70,  0, 1); // 1428 → 1498
  const purposeExitP  = clamp((scrolled - 1618) / 50,  0, 1); // 1618 → 1668 (+60 hold)

  // Vision (starts after Purpose fully gone at 1668 — no exit, scrolls to footer)
  const visionEntryP  = clamp((scrolled - 1678) / 70,  0, 1); // 1678 → 1748

  // ── BA: headline ────────────────────────────────────────────────────────────
  const baHeadlineOpacity = baEntryP * (1 - baExitP);
  const baHeadlineY       = (1 - baEntryP) * 40 + baExitP * -220;

  // ── Shared nav ──────────────────────────────────────────────────────────────
  // Nav persists through Vision (no exit drift — Vision is the final state)
  const navOpacity = tonEntryP * (1 - clamp((scrolled - 1820) / 30, 0, 1));
  const navY       = (1 - tonEntryP) * 500;

  const navItemColor = (i: number): string => {
    if (visionEntryP  >= 0.5) return i === 6 ? RED : DIM_WHITE; // Vision
    if (purposeEntryP >= 0.5) return i === 5 ? RED : DIM_WHITE; // Purpose
    if (propEntryP    >= 0.5) return i === 4 ? RED : DIM_WHITE; // Proposition
    if (bpEntryP      >= 0.5) return i === 3 ? RED : DIM_WHITE; // Brand Positioning
    if (tagEntryP     >= 0.5) return i === 2 ? RED : DIM_WHITE; // Tagline
    if (saEntryP      >= 0.5) return i === 1 ? RED : DIM_WHITE; // SIT Advantage
    return i === 0 ? RED : DIM_WHITE;                            // Tonality
  };

  // ── Tonality ────────────────────────────────────────────────────────────────
  const tonOpacity = tonEntryP * (1 - tonExitP);
  const tonY       = (1 - tonEntryP) * 500 + tonExitP * -80;

  // ── SIT Advantage: text ─────────────────────────────────────────────────────
  const saRightOpacity = saEntryP * (1 - map(saExitP, 0.30, 1.0, 0, 1));
  const saRightY       = (1 - saEntryP) * 500 + map(saExitP, 0.30, 1.0, 0, -80);

  // ── SIT Advantage: image ────────────────────────────────────────────────────
  const saImgOpacity = saEntryP * (1 - saExitP);
  const saImgY       = (1 - saEntryP) * 500 + map(saExitP, 0, 0.55, 0, -183);

  // ── Tagline: whole group enters and exits together ───────────────────────────
  const tagOpacity = tagEntryP * (1 - tagExitP);
  const tagY       = (1 - tagEntryP) * 120 + tagExitP * -60;

  // ── Brand Positioning: text + image as one group (no overlap ever) ───────────
  const bpOpacity = bpEntryP * (1 - bpExitP);
  const bpY       = (1 - bpEntryP) * 500 + bpExitP * -80;

  // ── Proposition: text + video as one group (no overlap ever) ─────────────────
  const propOpacity = propEntryP * (1 - propExitP);
  const propY       = (1 - propEntryP) * 500 + propExitP * -80;

  // ── Purpose: text-only paragraph ──────────────────────────────────────────────
  const purposeOpacity = purposeEntryP * (1 - purposeExitP);
  const purposeY       = (1 - purposeEntryP) * 500 + purposeExitP * -80;

  // ── Vision: headline + body, no exit ──────────────────────────────────────────
  const visionOpacity = visionEntryP;                      // fades in, never fades out
  const visionY       = (1 - visionEntryP) * 500;

  // ── Mobile ──────────────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <>
        <section style={{ backgroundColor: "#000", paddingTop: 64, paddingBottom: 64, width: "100%", boxSizing: "border-box" }}>
          {/* Headline sits inside the padding zone */}
          <h2 style={{ fontFamily: SANS, fontSize: 32, fontWeight: 600, color: "#fff", margin: "0 24px 32px", letterSpacing: "-0.02em" }}>
            Our Brand Architecture
          </h2>
          {/* Hero image — full bleed edge-to-edge */}
          <img
            src={BA_IMAGES[0].src}
            alt=""
            style={{ width: "100%", height: 240, objectFit: "cover", display: "block", marginBottom: 4 }}
          />
          {/* Remaining 4 images in a tight 2×2 grid, also full bleed */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
            {BA_IMAGES.slice(1).map((img, i) => (
              <img
                key={i}
                src={img.src}
                alt=""
                style={{ width: "100%", height: 150, objectFit: "cover", display: "block" }}
              />
            ))}
          </div>
        </section>

        <section style={{ backgroundColor: "#000", padding: "64px 24px", width: "100%", boxSizing: "border-box" }}>
          <h2 style={{ fontFamily: SANS, fontSize: 28, fontWeight: 500, color: "#fff", margin: "0 0 12px", letterSpacing: "-0.02em" }}>
            Confident, Authentic, Forward-looking
          </h2>
          <p style={{ fontFamily: SANS, fontSize: 15, lineHeight: "24px", color: "rgba(255,255,255,0.6)", margin: "0 0 32px" }}>
            The voice in which we communicate our messaging.
          </p>
          <img src="/images/university-for-industry/ba-portrait.jpg" alt="" style={{ width: "100%", objectFit: "cover", display: "block" }} />
        </section>

        <section style={{ backgroundColor: "#000", padding: "64px 24px", width: "100%", boxSizing: "border-box" }}>
          <h2 style={{ fontFamily: SANS, fontSize: 28, fontWeight: 500, color: "#fff", margin: "0 0 12px", letterSpacing: "-0.02em" }}>
            Lifelong & Authentic Learning, Industry, Impact
          </h2>
          <p style={{ fontFamily: SANS, fontSize: 15, lineHeight: "24px", color: "rgba(255,255,255,0.6)", margin: "0 0 32px" }}>
            The things we believe as a company, which inform how we act and communicate.
          </p>
          <img src="/images/university-for-industry/sa-main.jpg" alt="" style={{ width: "100%", objectFit: "cover", display: "block" }} />
        </section>

        <section style={{ backgroundColor: "#000", padding: "64px 24px", width: "100%", boxSizing: "border-box" }}>
          <p style={{ fontFamily: SANS, fontSize: 40, lineHeight: "48px", fontWeight: 600, letterSpacing: "-0.03em", margin: 0, color: "#fff" }}>
            We create<br />impact,<br /><span style={{ color: RED }}>together.</span>
          </p>
        </section>

        <section style={{ backgroundColor: "#000", padding: "64px 24px", width: "100%", boxSizing: "border-box" }}>
          <h2 style={{ fontFamily: SANS, fontSize: 28, fontWeight: 500, color: "#fff", margin: "0 0 24px", letterSpacing: "-0.03em" }}>
            Where future leaders create impact with industry
          </h2>
          <img src="/images/university-for-industry/bp-main.jpg" alt="" style={{ width: "100%", objectFit: "cover", display: "block" }} />
        </section>

        <section style={{ backgroundColor: "#000", padding: "64px 24px", width: "100%", boxSizing: "border-box" }}>
          <h2 style={{ fontFamily: SANS, fontSize: 28, fontWeight: 500, color: "#fff", margin: "0 0 24px", letterSpacing: "-0.03em" }}>
            The University for Industry
          </h2>
          <video
            src="/images/university-for-industry/sit-punggol-cinematic.mp4"
            autoPlay muted loop playsInline
            style={{ width: "100%", objectFit: "cover", display: "block" }}
          />
        </section>

        <section style={{ backgroundColor: "#000", padding: "64px 24px", width: "100%", boxSizing: "border-box" }}>
          <p style={{ fontFamily: SANS, fontSize: 18, lineHeight: "28px", fontWeight: 400, letterSpacing: "-0.01em", color: "#ffffff", margin: 0 }}>
            To maximise the potential of our learners and to innovate with industry, focused on outcomes through applied learning, research and community, so as to contribute to the economy and society.
          </p>
        </section>

        <section style={{ backgroundColor: "#000", padding: "64px 24px", width: "100%", boxSizing: "border-box" }}>
          <h2 style={{ fontFamily: SANS, fontSize: 32, lineHeight: "40px", fontWeight: 500, color: "#fff", margin: "0 0 16px", letterSpacing: "-0.03em" }}>
            Be cemented as the<br />
            'University for Industry'
          </h2>
          <p style={{ fontFamily: SANS, fontSize: 16, lineHeight: "24px", fontWeight: 400, color: "rgba(255,255,255,0.65)", margin: 0 }}>
            Our North Star for the next 10 years.
          </p>
        </section>
      </>
    );
  }

  // ── Desktop ──────────────────────────────────────────────────────────────────
  return (
    <div ref={wrapperRef} style={{ height: "1900vh", position: "relative" }}>
      <div style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", backgroundColor: "#000" }}>

        {/* ── BA: Images ──────────────────────────────────────────────────── */}
        {BA_IMAGES.map((img, i) => {
          const cx = img.figX + img.figW / 2;
          const cy = img.figY + img.figH / 2;
          const dx = cx - FCX;
          const dy = cy - FCY;

          // stagger = i * 24 CSS vh
          const imgEntry     = clamp((scrolled - i * 24) / 128, 0, 1);
          const exitRotation = baExitP * clamp(dx / FCX, -0.85, 0.85) * 55;
          const translateX   = (1 - imgEntry) * (-dx);
          const translateY   = (1 - imgEntry) * (-dy) + baExitP * -800;
          const scale        = 0.15 + imgEntry * 0.85;
          const opacity      = imgEntry * (1 - baExitP);

          return (
            <img key={img.src} src={img.src} alt="" style={{
              position: "absolute",
              left: `calc(50% + ${dx}px - ${img.figW / 2}px)`,
              top:  `calc(50% + ${dy}px - ${img.figH / 2}px)`,
              width: img.figW, height: img.figH, objectFit: "cover",
              transform: `translateX(${translateX.toFixed(2)}px) translateY(${translateY.toFixed(2)}px) rotate(${exitRotation.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
              opacity, willChange: "transform, opacity", pointerEvents: "none",
            }} />
          );
        })}

        {/* ── BA: Headline ─────────────────────────────────────────────────── */}
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10, pointerEvents: "none" }}>
          <h2 style={{
            fontFamily: SANS, fontSize: 56, fontWeight: 600, color: "#fff",
            margin: 0, letterSpacing: "-0.02em", textAlign: "center",
            opacity: baHeadlineOpacity,
            transform: `translateY(${baHeadlineY.toFixed(2)}px)`,
            willChange: "opacity, transform",
          }}>
            Our Brand Architecture
          </h2>
        </div>

        {/* ── Shared nav ───────────────────────────────────────────────────── */}
        <div style={{
          position: "absolute", left: 64, top: "calc(50% - 142px)", width: 287,
          opacity: navOpacity,
          transform: `translateY(${navY.toFixed(2)}px)`,
          willChange: "opacity, transform", zIndex: 20,
        }}>
          {NAV_ITEMS.map((label, i) => (
            <div key={label} style={{
              fontFamily: SANS, fontSize: 24, fontWeight: 500, lineHeight: "20px",
              color: navItemColor(i),
              marginBottom: i < NAV_ITEMS.length - 1 ? 24 : 0,
              transition: "color 0.2s ease",
            }}>
              {label}
            </div>
          ))}
        </div>

        {/* ── Tonality: text + image as one group ──────────────────────────── */}
        <div style={{
          position: "absolute", left: 880, top: "calc(50% - 230px)", width: 522,
          opacity: tonOpacity, transform: `translateY(${tonY.toFixed(2)}px)`,
          willChange: "opacity, transform", zIndex: 2,
        }}>
          <h2 style={{ fontFamily: SANS, fontSize: 48, lineHeight: "56px", fontWeight: 500, color: "#fff", margin: "0 0 16px", letterSpacing: "-0.03em" }}>
            Confident, Authentic, Forward-looking
          </h2>
          <p style={{ fontFamily: SANS, fontSize: 24, lineHeight: "34px", fontWeight: 400, color: "rgba(255,255,255,0.65)", margin: "0 0 24px" }}>
            The voice in which we communicate our messaging.
          </p>
          <img src="/images/university-for-industry/ba-portrait.jpg" alt=""
            style={{ width: 522, height: 278, objectFit: "cover", display: "block" }} />
        </div>

        {/* ── SA: Image ────────────────────────────────────────────────────── */}
        <div style={{
          position: "absolute", left: 880, top: "calc(50% - 34px)", width: 553, height: 281,
          opacity: saImgOpacity, transform: `translateY(${saImgY.toFixed(2)}px)`,
          willChange: "opacity, transform", zIndex: 3,
        }}>
          <img src="/images/university-for-industry/sa-main.jpg" alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>

        {/* ── SA: Headline + body ──────────────────────────────────────────── */}
        <div style={{
          position: "absolute", left: 880, top: "calc(50% - 248px)", width: 553,
          opacity: saRightOpacity, transform: `translateY(${saRightY.toFixed(2)}px)`,
          willChange: "opacity, transform", zIndex: 4,
        }}>
          <h2 style={{ fontFamily: SANS, fontSize: 48, lineHeight: "56px", fontWeight: 500, color: "#fff", margin: "0 0 16px", letterSpacing: "-0.03em" }}>
            Lifelong & Authentic Learning, Industry, Impact
          </h2>
          <p style={{ fontFamily: SANS, fontSize: 24, lineHeight: "34px", fontWeight: 400, color: "rgba(255,255,255,0.65)", margin: 0 }}>
            The things we believe as a company, which inform how we act and communicate.
          </p>
        </div>

        {/* ── Tagline: 3 lines float up and exit as one group ─────────────── */}
        <div style={{
          position: "absolute", left: 880, top: "calc(50% - 126px)", zIndex: 2, pointerEvents: "none",
          opacity: tagOpacity, transform: `translateY(${tagY.toFixed(2)}px)`,
          willChange: "opacity, transform",
        }}>
          {[
            { text: "We create",  color: "#ffffff" },
            { text: "impact,",    color: "#ffffff" },
            { text: "together.",  color: RED },
          ].map(({ text, color }) => (
            <span key={text} style={{
              display: "block",
              fontFamily: SANS, fontSize: 72, lineHeight: "84px",
              fontWeight: 600, letterSpacing: "-0.03em", color,
            }}>
              {text}
            </span>
          ))}
        </div>

        {/* ── Brand Positioning: text + image as one group (no overlap) ────── */}
        <div style={{
          position: "absolute", left: 880, top: "calc(50% - 211px)", width: 576,
          opacity: bpOpacity, transform: `translateY(${bpY.toFixed(2)}px)`,
          willChange: "opacity, transform", zIndex: 2,
        }}>
          <h2 style={{
            fontFamily: SANS, fontSize: 48, lineHeight: "56px",
            fontWeight: 500, color: "#ffffff",
            margin: "0 0 24px", letterSpacing: "-0.03em",
          }}>
            Where future leaders create impact with industry
          </h2>
          <img
            src="/images/university-for-industry/bp-main.jpg"
            alt=""
            style={{ width: 565, height: 286, objectFit: "cover", display: "block" }}
          />
        </div>

        {/* ── Proposition: text + video as one group (no overlap) ───────────── */}
        <div style={{
          position: "absolute", left: 880, top: "calc(50% - 183px)", width: 576,
          opacity: propOpacity, transform: `translateY(${propY.toFixed(2)}px)`,
          willChange: "opacity, transform", zIndex: 2,
        }}>
          <h2 style={{
            fontFamily: SANS, fontSize: 48, lineHeight: "56px",
            fontWeight: 500, color: "#ffffff",
            margin: "0 0 24px", letterSpacing: "-0.03em",
          }}>
            The University for Industry
          </h2>
          <video
            src="/images/university-for-industry/sit-punggol-cinematic.mp4"
            autoPlay muted loop playsInline
            style={{ width: 565, height: 286, objectFit: "cover", display: "block" }}
          />
        </div>

        {/* ── Purpose: text-only paragraph, 4 lines ────────────────────────── */}
        <div style={{
          position: "absolute", left: 880, top: "calc(50% - 62px)", width: 576,
          opacity: purposeOpacity, transform: `translateY(${purposeY.toFixed(2)}px)`,
          willChange: "opacity, transform", zIndex: 2,
        }}>
          <p style={{
            fontFamily: SANS, fontSize: 24, lineHeight: "31px",
            fontWeight: 400, letterSpacing: "-0.01em", color: "#ffffff",
            margin: 0,
          }}>
            To maximise the potential of our learners and<br />
            to innovate with industry, focused on outcomes<br />
            through applied learning, research and community,<br />
            so as to contribute to the economy and society.
          </p>
        </div>

        {/* ── Vision: headline + body, no exit (page scrolls to footer) ───────── */}
        {/* Headline: 2 lines × 56px = 112px. Gap 16px. Body ~24px. Total 152px.  */}
        {/* Centred: 152/2 = 76px → top: calc(50% - 76px)                         */}
        <div style={{
          position: "absolute", left: 880, top: "calc(50% - 76px)", width: 576,
          opacity: visionOpacity, transform: `translateY(${visionY.toFixed(2)}px)`,
          willChange: "opacity, transform", zIndex: 2,
        }}>
          <h2 style={{
            fontFamily: SANS, fontSize: 48, lineHeight: "56px",
            fontWeight: 500, color: "#ffffff",
            margin: "0 0 16px", letterSpacing: "-0.03em",
          }}>
            Be cemented as the<br />
            'University for Industry'
          </h2>
          <p style={{
            fontFamily: SANS, fontSize: 16, lineHeight: "24px",
            fontWeight: 400, color: "rgba(255,255,255,0.65)",
            margin: 0,
          }}>
            Our North Star for the next 10 years.
          </p>
        </div>

      </div>
    </div>
  );
}
