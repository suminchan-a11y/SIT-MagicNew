import React from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPWhatWeStandFor — Brand statement / mission section
 *
 * Source: Figma node 142:1132 (Magic file)
 * Size: 1512×508px
 *
 * Two-column horizontal layout — heading left, editorial body text right.
 * Both columns are 683px wide with a 10px gap. The group is pushed
 * right (justify-content: flex-end) so they sit flush against the
 * right padding boundary, leaving ~8px of natural breathing room on the left.
 *
 * The 32px body text is deliberate — this is a brand manifesto moment,
 * not regular body copy. It should feel weighty and intentional.
 */
export default function BPWhatWeStandFor() {
  const isMobile = useIsMobile();

  /* ── Mobile: stack vertically ── */
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#ffffff",
          padding: "64px 24px",
          display: "flex",
          flexDirection: "column",
          gap: "32px",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontWeight: 600,
            fontSize: "28px",
            lineHeight: "1.3",
            letterSpacing: 0,
            color: "#242424",
          }}
        >
          What we stand for
        </h2>
        <p
          style={{
            margin: 0,
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontWeight: 400,
            fontSize: "18px",
            lineHeight: "1.6",
            letterSpacing: 0,
            color: "#242424",
          }}
        >
          Every learner arrives with potential. We exist to detonate it through
          industry partnerships that are real, learning that is applied, and
          outcomes that outlast any curriculum. This is not a university that
          prepares people for the world. This is a university for industry.
        </p>
      </section>
    );
  }

  /* ── Desktop: exact Figma layout ── */
  return (
    <section
      style={{
        backgroundColor: "#ffffff",
        /*
         * Max-width matches the Figma frame width.
         * margin: 0 auto centres it on wider viewports.
         */
        maxWidth: "1512px",
        margin: "0 auto",
        boxSizing: "border-box",
        /*
         * Exact padding from Figma: T128 R64 B128 L64.
         * The tall top/bottom padding gives this section the
         * "breathing room" that makes the brand statement feel important.
         */
        padding: "128px 64px",
        display: "flex",
        flexDirection: "row",
        /*
         * justify-content: flex-end mirrors Figma's primaryAxisAlignItems: MAX.
         * With both columns totalling 1376px in a 1384px content area,
         * this pushes the pair ~8px rightward — matching the x:72 offset
         * observed on the heading node in Figma.
         */
        justifyContent: "flex-end",
        /* crossAxis: MIN = items align to the top of the row */
        alignItems: "flex-start",
        /* Exact gap from Figma */
        gap: "10px",
      }}
    >
      {/* ── Left column: section heading ── */}
      <h2
        style={{
          margin: 0,
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontWeight: 600,
          /* Exact from Figma: 40px SemiBold */
          fontSize: "40px",
          /* AUTO line-height in Figma = browser natural line height */
          lineHeight: "normal",
          letterSpacing: 0,
          color: "#242424",
          /*
           * Fixed column width from Figma: 683px.
           * flex-shrink: 0 prevents the column from compressing
           * if the viewport is slightly narrower than 1512px.
           */
          width: "683px",
          flexShrink: 0,
        }}
      >
        What we stand for
      </h2>

      {/* ── Right column: brand manifesto body ── */}
      <p
        style={{
          margin: 0,
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontWeight: 400,
          /* Exact from Figma: 32px Regular — this is editorial, not body copy */
          fontSize: "32px",
          lineHeight: "normal",
          letterSpacing: 0,
          color: "#242424",
          /* Fixed column width from Figma: 683px */
          width: "683px",
          flexShrink: 0,
        }}
      >
        Every learner arrives with potential. We exist to detonate it through
        industry partnerships that are real, learning that is applied, and
        outcomes that outlast any curriculum. This is not a university that
        prepares people for the world. This is a university for industry.
      </p>
    </section>
  );
}
