// U4IManifestoInteractive
//
// Load sequence:
//   1. Page opens → full manifesto text is visible for ~1s (user can read it)
//   2. Letters animate into a dense pile (chaotic scatter)
//   3. Hover the pile → letters fly back to their natural paragraph positions
//   4. Hover out → letters scatter back into the pile
//
// Mobile: static paragraph text (no hover on touch screens)
// Desktop: full interactive experience

import { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

// ── Full manifesto text ───────────────────────────────────────────────────────
const MANIFESTO_TEXT = `The future.
It is always changing.
A path of endless challenges,
With possibilities in all directions.
How do we face it?

Together.
Partnering the best in industry,
the real world becomes our classroom;
As the world changes, we innovate.
Through every collaboration,
Visionaries build; strategists execute.
And every learner becomes a practitioner.

This is the Singapore Institute of Technology.
Where every lab, every project,
is a launchpad.

We don't just study challenges.
We co-create solutions.
Action-oriented. Market-tested.
This is where visionaries bring their ideas to life.

We are the University for Industry.
Moving forward at the cutting edge.
We put theories into action.
And turn possibilities into reality.

The future. It is always changing,
But we don't just wait for it.
We chase it. Uniting industry trailblazers
With hands-on learners,
We are building a future we can call
our own.
Together.`;

// ── Seeded PRNG ───────────────────────────────────────────────────────────────
// Using a seeded random number generator so the pile layout is always the same —
// not random on every page load. Seed = 42 (arbitrary).
function makePRNG(seed: number) {
  let s = seed >>> 0;
  return () => {
    s ^= s << 13;
    s ^= s >> 17;
    s ^= s << 5;
    return (s >>> 0) / 0x100000000;
  };
}

// ── Type definitions ──────────────────────────────────────────────────────────
interface CharData {
  char: string;
  // Natural (paragraph) position — measured from ghost render
  natX: number;
  natY: number;
  // Pile offsets — how far to translate from natural position to reach the pile
  pileOffsetX: number;
  pileOffsetY: number;
  pileRot: number; // degrees
  // Per-character animation timing (pre-calculated so they don't change on re-render)
  jumbleDelay: number;   // delay when scattering on load (natural → pile)
  revealDelay: number;   // delay when revealing on hover (pile → natural)
  scatterDelay: number;  // delay when scattering on hover-out (natural → pile)
}

// ── Constants ─────────────────────────────────────────────────────────────────
const FONT_SIZE = 48;
const LINE_HEIGHT = 64;
const FONT = "'IBM Plex Sans', sans-serif";

// ── Component ─────────────────────────────────────────────────────────────────
export default function U4IManifestoInteractive() {
  const isMobile = useIsMobile();

  // refs
  const containerRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);

  // state
  const [chars, setChars] = useState<CharData[]>([]);
  const [containerH, setContainerH] = useState(0);
  const [ready, setReady] = useState(false);
  const [isPiled, setIsPiled] = useState(false);   // true = letters in pile position
  const [isHovered, setIsHovered] = useState(false);

  // Whether letters should show in pile position:
  // piled AND not hovered → pile
  // not yet piled, OR hovered → natural paragraph positions
  const showPile = isPiled && !isHovered;

  // ── Measure natural positions after fonts load ────────────────────────────
  useEffect(() => {
    if (isMobile) return;

    document.fonts.ready.then(() => {
      if (!ghostRef.current || !containerRef.current) return;

      const cRect = containerRef.current.getBoundingClientRect();
      const ghostH = ghostRef.current.scrollHeight;
      setContainerH(ghostH);

      // querySelectorAll gives us every character span in document order
      const spans = ghostRef.current.querySelectorAll<HTMLSpanElement>("span[data-ci]");

      const rand = makePRNG(42);

      // Pile centre: horizontally centred, vertically centred in the container
      const pileCX = cRect.width / 2;
      const pileCY = ghostH / 2;

      // How many visible (non-whitespace) characters we'll render
      let visIdx = 0;
      const totalVisChars = Array.from(spans).filter(
        (s) => s.textContent && s.textContent !== " " && s.textContent !== "\n"
      ).length;

      const measured: CharData[] = [];

      spans.forEach((span) => {
        const char = span.textContent ?? "";
        // Skip spaces and newlines — they have no visible glyph to render
        if (!char || char === " " || char === "\n") return;

        const sRect = span.getBoundingClientRect();
        const natX = sRect.left - cRect.left;
        const natY = sRect.top - cRect.top;

        // ── Pile position ──────────────────────────────────────────────────
        // Distribute letters in an ellipse centred on pileCX/pileCY.
        // Using rand()² makes most letters cluster near the centre (dense core).
        const angle = rand() * Math.PI * 2;
        const radius = rand() * rand() * 350;
        const pileAbsX = pileCX + Math.cos(angle) * radius * 1.4; // wider horizontally
        const pileAbsY = pileCY + Math.sin(angle) * radius;

        // Offset is the delta from natural position to pile position
        const pileOffsetX = pileAbsX - natX;
        const pileOffsetY = pileAbsY - natY;
        const pileRot = (rand() - 0.5) * 60; // -30° to +30°

        // ── Stagger delays ──────────────────────────────────────────────────
        const progress = visIdx / Math.max(totalVisChars - 1, 1); // 0 → 1

        // Jumble (natural → pile): slight random delay — feels like letters losing grip
        const jumbleDelay = rand() * 200;

        // Reveal (pile → natural): left-to-right, top-to-bottom wave
        const revealDelay = progress * 350;

        // Scatter (natural → pile on hover-out): small random, slightly faster
        const scatterDelay = rand() * 80;

        measured.push({
          char,
          natX,
          natY,
          pileOffsetX,
          pileOffsetY,
          pileRot,
          jumbleDelay,
          revealDelay,
          scatterDelay,
        });
        visIdx++;
      });

      setChars(measured);
      setReady(true);
    });
  }, [isMobile]);

  // ── Trigger the initial jumble after a short reading window ───────────────
  useEffect(() => {
    if (!ready) return;
    // Give user ~1s to see the text before it scrambles
    const t = setTimeout(() => setIsPiled(true), 1000);
    return () => clearTimeout(t);
  }, [ready]);

  // ── Mobile: just render the text as-is ───────────────────────────────────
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
        <p
          style={{
            fontFamily: FONT,
            fontSize: 15,
            lineHeight: "26px",
            fontWeight: 400,
            color: "#242424",
            whiteSpace: "pre-line",
            margin: 0,
          }}
        >
          {MANIFESTO_TEXT}
        </p>
      </section>
    );
  }

  // ── Desktop ───────────────────────────────────────────────────────────────
  return (
    <section
      style={{
        backgroundColor: "#ffffff",
        padding: "128px 64px",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* Outer wrapper sets the cursor and hover area */}
      <div
        ref={containerRef}
        style={{
          position: "relative",
          // Once measured, fix the height so the section doesn't collapse
          // (absolutely positioned children don't contribute to flow height)
          height: ready ? containerH : undefined,
          minHeight: ready ? undefined : 200,
          cursor: isPiled && !isHovered ? "crosshair" : "default",
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* ── Ghost render ─────────────────────────────────────────────────
            Invisible — only here so we can measure where each character lives
            in the natural paragraph layout. Unmounts once measured. */}
        {!ready && (
          <div
            ref={ghostRef}
            aria-hidden="true"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              visibility: "hidden",
              pointerEvents: "none",
              fontFamily: FONT,
              fontSize: FONT_SIZE,
              lineHeight: `${LINE_HEIGHT}px`,
              fontWeight: 400,
              color: "#242424",
              // white-space: pre so \n characters create real line breaks
              whiteSpace: "pre",
            }}
          >
            {MANIFESTO_TEXT.split("").map((char, i) => (
              <span key={i} data-ci={i}>
                {char}
              </span>
            ))}
          </div>
        )}

        {/* ── Active layer ─────────────────────────────────────────────────
            Each character is absolutely positioned at its natural coordinates.
            CSS transform moves it to/from the pile. */}
        {ready &&
          chars.map((c, i) => {
            // Choose transform based on current state
            const inPile = showPile;
            const transform = inPile
              ? `translate(${c.pileOffsetX}px, ${c.pileOffsetY}px) rotate(${c.pileRot}deg)`
              : "translate(0px, 0px) rotate(0deg)";

            // Choose transition based on direction of movement
            let transition: string;
            if (inPile && !isPiled) {
              // Jumble on load (natural → pile): fast, chaotic
              transition = `transform 700ms cubic-bezier(0.55, 0, 1, 0.45) ${c.jumbleDelay}ms`;
            } else if (inPile) {
              // Scatter on hover-out (natural → pile): snappy
              transition = `transform 500ms cubic-bezier(0.55, 0, 1, 0.45) ${c.scatterDelay}ms`;
            } else if (isPiled) {
              // Reveal on hover (pile → natural): springy wave
              transition = `transform 700ms cubic-bezier(0.34, 1.56, 0.64, 1) ${c.revealDelay}ms`;
            } else {
              // Initial render before first jumble: no transition (just appear in place)
              transition = "none";
            }

            return (
              <span
                key={i}
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: c.natX,
                  top: c.natY,
                  fontFamily: FONT,
                  fontSize: FONT_SIZE,
                  lineHeight: `${LINE_HEIGHT}px`,
                  fontWeight: 400,
                  color: "#242424",
                  transform,
                  transition,
                  willChange: "transform",
                  // Prevent text from wrapping or being selectable
                  whiteSpace: "pre",
                  userSelect: "none",
                  pointerEvents: "none",
                }}
              >
                {c.char}
              </span>
            );
          })}

        {/* ── Accessible text ──────────────────────────────────────────────
            Hidden from view but readable by screen readers */}
        {ready && (
          <p
            style={{
              position: "absolute",
              width: 1,
              height: 1,
              overflow: "hidden",
              clip: "rect(0,0,0,0)",
              whiteSpace: "nowrap",
            }}
          >
            {MANIFESTO_TEXT}
          </p>
        )}

        {/* ── "Hover to reveal" hint ────────────────────────────────────────
            Fades in after the jumble, fades out on hover */}
        {ready && (
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              // Place the hint just below the vertical centre of the pile
              top: "50%",
              left: "50%",
              transform: "translate(-50%, 160px)",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 12,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "#8C8C8C",
              pointerEvents: "none",
              opacity: isPiled && !isHovered ? 1 : 0,
              transition: "opacity 400ms ease",
            }}
          >
            Hover to reveal
          </div>
        )}
      </div>
    </section>
  );
}
