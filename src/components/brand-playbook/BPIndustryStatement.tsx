import React, { useRef, useState, useLayoutEffect, useEffect } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPIndustryStatement — sticky-scroll soft reveal
 *
 * Source: Figma node 167:793 (Magic file / Brand page)
 *
 * Mirrors the BPMissionStatement pattern — lines start fully hidden (opacity 0)
 * and each line fades in to full black as the user scrolls through
 * SCROLLS viewport-heights of sticky window.
 *
 * Desktop: text is right-aligned (681px block pushed to right edge).
 * Mobile: full-width, left-aligned.
 */

const SCROLLS = 4; // sticky-scroll window in viewport heights
const DIM     = 0; // unrevealed lines are fully hidden

const TEXT = "We design confidence through outcomes validated with the industry.";

const WORDS = TEXT.split(" ");

export default function BPIndustryStatement() {
  const isMobile = useIsMobile();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const wordRefs   = useRef<(HTMLSpanElement | null)[]>([]);

  const [lines, setLines]                 = useState<string[]>([]);
  const [revealedCount, setRevealedCount] = useState(0);

  /* ── Phase 1: group words into visual lines via DOM measurement ── */
  useLayoutEffect(() => {
    const spans = wordRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (spans.length === 0) return;

    const groups: string[][] = [];
    let current: string[]    = [];
    let lastTop: number | null = null;

    spans.forEach((span, i) => {
      const top = span.offsetTop;
      if (lastTop !== null && top !== lastTop) {
        groups.push(current);
        current = [];
      }
      current.push(WORDS[i]);
      lastTop = top;
    });
    if (current.length > 0) groups.push(current);

    setLines(groups.map(g => g.join(" ")));
  }, [isMobile]);

  /* ── Phase 2: scroll-driven reveal ── */
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || lines.length === 0) return;

    const update = () => {
      const rect       = wrapper.getBoundingClientRect();
      const scrollable = wrapper.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const traveled = Math.max(0, -rect.top);
      const progress = Math.min(1, traveled / scrollable);

      const count = Math.min(
        lines.length,
        Math.floor(progress * lines.length) + 1
      );
      setRevealedCount(count);
    };

    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, [lines]);

  /* ── Shared styles ── */
  const wrapperHeight = `${(SCROLLS + 1) * 100}vh`;

  const sectionStyle: React.CSSProperties = {
    position:        "sticky",
    top:             0,
    height:          "100vh",
    backgroundColor: "#FFFFFF",
    display:         "flex",
    alignItems:      "center",
    justifyContent:  isMobile ? "flex-start" : "flex-end",
    padding:         isMobile ? "0 24px" : "0 64px",
    boxSizing:       "border-box",
  };

  const pStyle: React.CSSProperties = {
    fontFamily:    "'IBM Plex Sans', sans-serif",
    fontWeight:    500,
    fontSize:      isMobile ? "36px" : "80px",
    lineHeight:    isMobile ? "46px" : "100px",
    letterSpacing: isMobile ? "-0.02em" : "0",
    color:         "#000000",
    margin:        0,
    width:         isMobile ? undefined : "681px",
    flexShrink:    0,
  };

  const lh = isMobile ? "46px" : "100px";

  /* ── Phase 1 render: invisible word spans for measurement ── */
  if (lines.length === 0) {
    return (
      <div ref={wrapperRef} style={{ height: wrapperHeight, position: "relative" }}>
        <section style={{ ...sectionStyle, visibility: "hidden" }}>
          <p style={pStyle}>
            {WORDS.map((word, i) => (
              <React.Fragment key={i}>
                <span ref={el => { wordRefs.current[i] = el; }}>{word}</span>
                {i < WORDS.length - 1 && " "}
              </React.Fragment>
            ))}
          </p>
        </section>
      </div>
    );
  }

  /* ── Inline helper: render a line, wrapping "confidence" in a red band ── */
  const renderLine = (line: string) => {
    const WORD = "confidence";
    const idx  = line.indexOf(WORD);
    if (idx === -1) return line;

    return (
      <>
        {line.slice(0, idx)}
        <span
          style={{
            display:         "inline-block",
            verticalAlign:   "middle",
            position:        "relative",
            width:           isMobile ? "200px" : "420px",
            height:          isMobile ? "44px"  : "83px",
            backgroundColor: "#DA291C",
            transform:       "rotate(-1deg)",
            transformOrigin: "center center",
            overflow:        "visible",
          }}
        >
          <span
            style={{
              position:   "absolute",
              top:        "50%",
              left:       "50%",
              transform:  "translate(-50%, -50%) rotate(1deg)",
              color:      "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            {WORD}
          </span>
        </span>
        {line.slice(idx + WORD.length)}
      </>
    );
  };

  /* ── Phase 2 render: sticky scroll with soft opacity reveal ── */
  return (
    <div ref={wrapperRef} style={{ height: wrapperHeight, position: "relative" }}>
      <section style={sectionStyle}>
        <p style={pStyle}>
          {lines.map((line, lineIdx) => (
            <span
              key={lineIdx}
              style={{
                display:    "block",
                lineHeight: lh,
                color:      "#000000",
                opacity:    lineIdx < revealedCount ? 1 : DIM,
                transition: "opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1)",
                willChange: "opacity",
              }}
            >
              {renderLine(line)}
            </span>
          ))}
        </p>
      </section>
    </div>
  );
}
