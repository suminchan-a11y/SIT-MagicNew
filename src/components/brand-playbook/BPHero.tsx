import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPHero — Brand Playbook opening hero
 *
 * Source: Figma node 142:1131 in Magic file (lLz7GdE0xaW5GFEN3JTlNj)
 *
 * Headline uses a word-by-word slot-machine reveal:
 * each word is clipped inside an overflow:hidden wrapper and rises from
 * below into view, staggered left-to-right. Same visual mechanic as the
 * typeface specimen letters.
 */

const WORDS = [
  { text: "Let's",     color: "#232323" },
  { text: "create",    color: "#232323" },
  { text: "impact,",   color: "#232323" },
  { text: "together.", color: "#DA291C" },
];

export default function BPHero() {
  const isMobile = useIsMobile();
  const ref      = useRef<HTMLElement>(null);
  const inView   = useInView(ref, { once: true, amount: 0.2 });

  /**
   * Render the headline with per-word rise animation.
   * Each word is wrapped in an overflow:hidden inline-block that clips the
   * word while it travels from y=115% (hidden below) to y=0 (in place).
   */
  const headline = (
    fontSize:   string,
    lineHeight: string,
    margin:     React.CSSProperties["margin"],
    maxWidth:   string | undefined,
    stagger:    number,
  ) => (
    <h1
      style={{
        margin,
        fontFamily:    "'IBM Plex Sans', sans-serif",
        fontWeight:    600,
        fontSize,
        lineHeight,
        letterSpacing: "-0.03em",
        maxWidth,
      }}
    >
      {WORDS.map((word, i) => (
        <React.Fragment key={i}>
          {/* Clip wrapper — hides the word while it sits below the baseline.
               paddingBottom + negative marginBottom creates room for descenders
               (g, y, p) without shifting surrounding layout. */}
          <span
            style={{
              display:       "inline-block",
              overflow:      "hidden",
              verticalAlign: "bottom",
              paddingBottom: "0.15em",
              marginBottom:  "-0.15em",
            }}
          >
            <motion.span
              style={{ display: "inline-block", color: word.color }}
              initial={{ y: "115%" }}
              animate={inView ? { y: "0%" } : { y: "115%" }}
              transition={{
                duration: 0.9,
                delay:    0.1 + i * stagger,
                ease:     [0.16, 1, 0.3, 1],
              }}
            >
              {word.text}
            </motion.span>
          </span>
          {/* Natural space between words — outside the clip so it's always visible */}
          {i < WORDS.length - 1 && "\u00A0"}
        </React.Fragment>
      ))}
    </h1>
  );

  /* ── Mobile layout ── */
  if (isMobile) {
    return (
      <section
        ref={ref}
        style={{
          fontFamily:      "'IBM Plex Sans', sans-serif",
          backgroundColor: "#FFFFFF",
          padding:         "32px 24px 48px",
          display:         "flex",
          flexDirection:   "column",
          gap:             "40px",
        }}
      >
        {/* Label */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        >
          <span style={{
            fontFamily:    "'IBM Plex Mono', monospace",
            fontSize:      10,
            fontWeight:    400,
            color:         "#8C8C8C",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}>
            Our Brand
          </span>
        </motion.div>

        {headline("56px", "58px", 0, undefined, 0.10)}
      </section>
    );
  }

  /* ── Desktop layout ── */
  return (
    <section
      ref={ref}
      style={{
        fontFamily:      "'IBM Plex Sans', sans-serif",
        backgroundColor: "#FFFFFF",
        maxWidth:        "1512px",
        margin:          "0 auto",
        padding:         "40px 64px 80px",
        display:         "flex",
        flexDirection:   "column",
        boxSizing:       "border-box",
        minHeight:       "727px",
      }}
    >
      {/* Label */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
      >
        <span style={{
          fontFamily:    "'IBM Plex Mono', monospace",
          fontSize:      12,
          fontWeight:    400,
          color:         "#8C8C8C",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
        }}>
          Our Brand
        </span>
      </motion.div>

      {headline("180px", "160px", "auto 0 0 0", "962px", 0.15)}
    </section>
  );
}
