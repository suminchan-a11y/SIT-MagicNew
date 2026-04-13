import React from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPFocusMark — "Focus Mark" editorial hero section
 *
 * Source: Figma node 167:961 (Magic file / Brand page)
 * Size: 1512×700px
 *
 * Background: #F4F3EF (warm off-white)
 * The red rectangle and text are a single rotated group (-1°).
 * Rotating the wrapper together keeps text and band locked in sync.
 *
 * Typography: IBM Plex Sans SemiBold 600 / 200px / 200px lh / -6px ls / white
 * Rectangle:  #DA291C, pads ~5px top-bottom, ~40px left-right around the text
 */

export default function BPFocusMark() {
  const isMobile = useIsMobile();

  /* ── Mobile ── */
  if (isMobile) {
    return (
      <section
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
        {/* Rotated group — rectangle is the background of this wrapper */}
        <div
          style={{
            transform:       "rotate(-1deg)",
            backgroundColor: "#DA291C",
            paddingTop:      "4px",
            paddingBottom:   "4px",
            paddingLeft:     "20px",
            paddingRight:    "20px",
            display:         "inline-block",
          }}
        >
          <span
            style={{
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
          </span>
        </div>
      </section>
    );
  }

  /* ── Desktop ── */
  return (
    <section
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
      {/*
       * Rotated group: the red div IS the rectangle.
       * Rotating the wrapper makes both the band and text tilt together (-1°),
       * matching the Figma where rect and text are a single rotated composition.
       */}
      <div
        style={{
          transform:       "rotate(-1deg)",
          backgroundColor: "#DA291C",
          paddingTop:      "5px",
          paddingBottom:   "5px",
          paddingLeft:     "40px",
          paddingRight:    "40px",
          display:         "inline-block",
        }}
      >
        <span
          style={{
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
        </span>
      </div>
    </section>
  );
}
