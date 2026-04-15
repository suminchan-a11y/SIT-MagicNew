import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPFocusMark — "Focus Mark" editorial hero section
 *
 * Source: Figma node 167:961 (Magic file / Brand page)
 * Size: 1512×700px
 *
 * Scroll-driven animation — values tied directly to scroll position so
 * both entrance and exit are always visible regardless of scroll speed.
 *
 * scrollYProgress: 0 = section bottom hits viewport bottom (entering from below)
 *                  1 = section top hits viewport top (fully scrolled past)
 *
 * ENTRANCE:
 *   Band  — progress 0.05 → 0.20 : y 150→0, opacity 0→1
 *   Text  — progress 0.13 → 0.27 : y 24→0,  opacity 0→1  (staggered)
 *
 * EXIT:
 *   Band  — progress 0.72 → 0.86 : y 0→-120, opacity 1→0
 *   Text  — progress 0.79 → 0.92 : y 0→-24,  opacity 1→0  (staggered after band)
 *
 * rotate: -1 keeps right side higher (counterclockwise tilt).
 */

export default function BPFocusMark() {
  const isMobile   = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);

  // "center end" = progress 0 when the section's centre hits the viewport bottom
  // (section is already half visible). This ensures the entrance animation plays
  // while the band is actually in the viewport, not while it's below the fold.
  const { scrollYProgress } = useScroll({
    target:  sectionRef,
    offset:  ["center end", "end start"],
  });

  /* ── Band (rectangle) ── */
  const bandY = useTransform(
    scrollYProgress,
    [0,    0.30, 0.70, 0.90],
    [120,  0,    0,   -120],
  );
  const bandOpacity = useTransform(
    scrollYProgress,
    [0,    0.30, 0.70, 0.90],
    [0,    1,    1,    0],
  );

  /* ── Text — entrance and exit both slightly later than the band ── */
  const textY = useTransform(
    scrollYProgress,
    [0.08, 0.35, 0.75, 0.92],
    [24,   0,    0,   -24],
  );
  const textOpacity = useTransform(
    scrollYProgress,
    [0.08, 0.35, 0.75, 0.92],
    [0,    1,    1,    0],
  );

  /* ── Mobile ── */
  if (isMobile) {
    return (
      <section
        ref={sectionRef}
        style={{
          width:           "100%",
          height:          "300px",
          backgroundColor: "#F4F3EF",
          display:         "flex",
          alignItems:      "center",
          justifyContent:  "center",
          overflow:        "hidden",
          boxSizing:       "border-box",
        }}
      >
        <motion.div
          style={{
            y:               bandY,
            opacity:         bandOpacity,
            rotate:          -1,
            backgroundColor: "#DA291C",
            paddingTop:      "4px",
            paddingBottom:   "4px",
            paddingLeft:     "20px",
            paddingRight:    "20px",
            display:         "inline-block",
          }}
        >
          <motion.span
            style={{
              y:             textY,
              opacity:       textOpacity,
              fontFamily:    "'IBM Plex Sans', sans-serif",
              fontWeight:    600,
              fontSize:      "clamp(56px, 14vw, 90px)",
              lineHeight:    1,
              letterSpacing: "-0.03em",
              color:         "#FFFFFF",
              display:       "block",
              whiteSpace:    "nowrap",
            }}
          >
            Focus Mark
          </motion.span>
        </motion.div>
      </section>
    );
  }

  /* ── Desktop ── */
  return (
    <section
      ref={sectionRef}
      style={{
        width:           "100%",
        height:          "700px",
        backgroundColor: "#F4F3EF",
        display:         "flex",
        alignItems:      "center",
        justifyContent:  "center",
        overflow:        "hidden",
        boxSizing:       "border-box",
      }}
    >
      <motion.div
        style={{
          y:               bandY,
          opacity:         bandOpacity,
          rotate:          -1,
          backgroundColor: "#DA291C",
          paddingTop:      "5px",
          paddingBottom:   "5px",
          paddingLeft:     "40px",
          paddingRight:    "40px",
          display:         "inline-block",
        }}
      >
        <motion.span
          style={{
            y:             textY,
            opacity:       textOpacity,
            fontFamily:    "'IBM Plex Sans', sans-serif",
            fontWeight:    600,
            fontSize:      "200px",
            lineHeight:    "200px",
            letterSpacing: "-6px",
            color:         "#FFFFFF",
            display:       "block",
            whiteSpace:    "nowrap",
          }}
        >
          Focus Mark
        </motion.span>
      </motion.div>
    </section>
  );
}
