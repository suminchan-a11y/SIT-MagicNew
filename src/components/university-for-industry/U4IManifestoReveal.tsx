// U4IManifestoReveal — Full manifesto poem, one stanza at a time
// Replaces both U4IManifesto and U4IManifestoContd.
//
// Scroll formula: scrolled = -rect.top * 100 / window.innerHeight (CSS vh units)
// One unit = 1 CSS vh = 1% of viewport height.
//
// ── Timeline (CSS vh) ─────────────────────────────────────────────────────────
//
//   Each stanza cycle: 40vh entry | 110vh hold | 30vh exit  (= 180vh total)
//   Stanzas stagger 160vh apart (20vh crossfade so transitions feel seamless)
//   Last stanza (index 5): no exit — holds until wrapper ends
//
//   Stanza 0 entry:  0   → 40    (exit starts at 150)
//   Stanza 1 entry:  160 → 200   (exit starts at 310)
//   Stanza 2 entry:  320 → 360   (exit starts at 470)
//   Stanza 3 entry:  480 → 520   (exit starts at 630)
//   Stanza 4 entry:  640 → 680   (exit starts at 790)
//   Stanza 5 entry:  800 → 840   (holds until ~1000, no exit)
//
//   Wrapper: 1100vh  (max scrolled = 1000 CSS vh, stanza 5 holds 840–1000)
//
// ── Layout ────────────────────────────────────────────────────────────────────
//   All stanzas: text-align left, centred in viewport (600px wide)
//   "Together." (stanzas 2 and 6): red #DA291C, bold

import { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

const SANS = "'IBM Plex Sans', sans-serif";
const RED  = "#DA291C";

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

// -1 means no red line in this stanza
const STANZAS: {
  lines: string[];
  align: "center" | "left";
  redLine: number;
}[] = [
  {
    lines: [
      "The future.",
      "It is always changing.",
      "A path of endless challenges,",
      "With possibilities in all directions.",
      "How do we face it?",
    ],
    align: "left",
    redLine: -1,
  },
  {
    lines: [
      "Together.",
      "Partnering the best in industry,",
      "the real world becomes our classroom;",
      "As the world changes, we innovate.",
      "Through every collaboration,",
      "Visionaries build; strategists execute.",
      "And every learner becomes a practitioner.",
    ],
    align: "left",
    redLine: 0, // "Together." — first line
  },
  {
    lines: [
      "This is the Singapore Institute",
      "of Technology.",
      "Where every lab, every project,",
      "is a launchpad.",
    ],
    align: "left",
    redLine: -1,
  },
  {
    lines: [
      "We don't just study challenges.",
      "We co-create solutions.",
      "Action-oriented. Market-tested.",
      "This is where visionaries bring their ideas to life.",
    ],
    align: "left",
    redLine: -1,
  },
  {
    lines: [
      "We are the University for Industry.",
      "Moving forward at the cutting edge.",
      "We put theories into action.",
      "And turn possibilities into reality.",
    ],
    align: "left",
    redLine: -1,
  },
  {
    lines: [
      "The future. It is always changing,",
      "But we don't just wait for it.",
      "We chase it. Uniting industry trailblazers",
      "With hands-on learners,",
      "We are building a future we can call",
      "our own.",
      "Together.",
    ],
    align: "left",
    redLine: 6, // "Together." — last line
  },
];

export default function U4IManifestoReveal() {
  const isMobile   = useIsMobile();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(0);

  useEffect(() => {
    if (isMobile) return;
    const onScroll = () => {
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      // × 100 converts to CSS vh units — required so thresholds above work correctly
      setScrolled(Math.max(0, -rect.top * 100 / window.innerHeight));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isMobile]);

  // ── Mobile — all stanzas stacked, no animation ───────────────────────────
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#ffffff",
          padding: "64px 24px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {STANZAS.map((stanza, i) => (
          <div
            key={i}
            style={{ marginBottom: i < STANZAS.length - 1 ? 40 : 0 }}
          >
            {stanza.lines.map((line, j) => (
              <div
                key={j}
                style={{
                  fontFamily: SANS,
                  fontSize: 20,
                  lineHeight: "32px",
                  fontWeight: j === stanza.redLine ? 700 : 400,
                  color: j === stanza.redLine ? RED : "#242424",
                  textAlign: stanza.align,
                }}
              >
                {line}
              </div>
            ))}
          </div>
        ))}
      </section>
    );
  }

  // ── Desktop — sticky scroll, one stanza at a time ────────────────────────
  return (
    <div ref={wrapperRef} style={{ height: "1100vh", position: "relative" }}>
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
          backgroundColor: "#ffffff",
        }}
      >
        {STANZAS.map((stanza, i) => {
          const isLast = i === STANZAS.length - 1;

          // Entry: rises from +40px into position, opacity 0→1
          const entryP = clamp((scrolled - i * 160) / 40, 0, 1);
          // Exit: drifts to -40px, opacity 1→0 (last stanza never exits)
          // Hold is 110vh (entry ends at +40, exit starts at +150)
          const exitP  = isLast ? 0 : clamp((scrolled - (i * 160 + 150)) / 30, 0, 1);

          const opacity = entryP * (1 - exitP);
          // +40px when entering, 0 at rest, -40px when exiting
          const animY   = (1 - entryP) * 40 - exitP * 40;

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 600,
                // translateX(-50%) centres the 600px block horizontally
                // translateY(-50%) centres it vertically, then animY offsets for animation
                transform: `translateX(-50%) translateY(calc(-50% + ${animY.toFixed(2)}px))`,
                opacity,
                willChange: "opacity, transform",
                pointerEvents: "none",
              }}
            >
              {stanza.lines.map((line, j) => (
                <div
                  key={j}
                  style={{
                    fontFamily: SANS,
                    fontSize: 32,
                    lineHeight: "48px",
                    fontWeight: j === stanza.redLine ? 700 : 400,
                    color: j === stanza.redLine ? RED : "#242424",
                    textAlign: stanza.align,
                  }}
                >
                  {line}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
