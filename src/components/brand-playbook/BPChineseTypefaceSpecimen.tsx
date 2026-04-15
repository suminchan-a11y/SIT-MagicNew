import React, { useState, useEffect, useRef } from "react";
import { useInView } from "framer-motion";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPChineseTypefaceSpecimen — Giant Chinese typeface showcase with infinite slot-machine cycling
 *
 * Source: Figma node 247:610 (Magic file)
 * Size: 1512×821px
 *
 * Each slot is a clipped 2-item column that scrolls up (translateY) on each step,
 * then snaps back — seamless infinite loop. Staggered left-to-right: 黑 → 体 → 黑 → 體.
 * Animation restarts every time the section re-enters the viewport.
 *
 * Sequences (loop continuously):
 *   Slot 0 SC red:   黑 → 创 → 影 → 黑 …
 *   Slot 1 SC white: 体 → 造 → 响 → 体 …
 *   Slot 2 SC red:   黑 → 創 → 影 → 黑 …
 *   Slot 3 TC white: 體 → 造 → 響 → 體 …
 */

const SEQUENCES = [
  ["黑", "创", "影"],   // slot 0: SC red   — simplified first char
  ["体", "造", "响"],   // slot 1: SC white  — simplified second char
  ["黑", "創", "影"],   // slot 2: SC red   — traditional first char
  ["體", "造", "響"],   // slot 3: TC white  — traditional second char
];

const STAGGER    = 200;
const CYCLE      = 2200;
const TRANSITION = 800;
const PAUSE_TOP  = 450;

type SlotState = {
  current: string;
  next:    string;
  step:    number;
  moving:  boolean;
};

const makeInitial = (): SlotState[] =>
  SEQUENCES.map(seq => ({
    current: seq[0],
    next:    seq[1 % seq.length],
    step:    0,
    moving:  false,
  }));

export default function BPChineseTypefaceSpecimen() {
  const isMobile   = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const inView     = useInView(sectionRef, { once: false, amount: 0.3 });
  const timers     = useRef<ReturnType<typeof setTimeout>[]>([]);
  const intervals  = useRef<ReturnType<typeof setInterval>[]>([]);

  const [slots, setSlots] = useState<SlotState[]>(makeInitial);

  const stopAll = () => {
    timers.current.forEach(clearTimeout);
    intervals.current.forEach(clearInterval);
    timers.current    = [];
    intervals.current = [];
  };

  useEffect(() => {
    if (!inView) {
      stopAll();
      return;
    }

    setSlots(makeInitial());
    stopAll();

    SEQUENCES.forEach((seq, i) => {
      const tick = () => {
        setSlots(prev => {
          const n = [...prev];
          n[i] = { ...n[i], moving: true };
          return n;
        });

        const reset = setTimeout(() => {
          setSlots(prev => {
            const n    = [...prev];
            const next = (n[i].step + 1) % seq.length;
            const peek = (next + 1) % seq.length;
            n[i] = {
              current: seq[next],
              next:    seq[peek],
              step:    next,
              moving:  false,
            };
            return n;
          });
        }, TRANSITION + PAUSE_TOP);

        timers.current.push(reset);
      };

      const delay = setTimeout(() => {
        tick();
        const id = setInterval(tick, CYCLE);
        intervals.current.push(id);
      }, i * STAGGER);

      timers.current.push(delay);
    });

    return stopAll;
  }, [inView]);

  const chars = (fontSize: string, slotHeight: number) => {
    const renderSlot = (
      i:          number,
      color:      string,
      fontFamily: string,
    ) => {
      const { current, next, moving } = slots[i];
      return (
        <span
          key={i}
          style={{
            display:       "inline-block",
            overflow:      "hidden",
            height:        `${slotHeight}px`,
            verticalAlign: "bottom",
          }}
        >
          <span
            style={{
              display:    "block",
              willChange: "transform",
              transform:  moving ? `translateY(-${slotHeight}px)` : "translateY(0)",
              transition: moving
                ? `transform ${TRANSITION}ms cubic-bezier(0.4, 0, 0.2, 1)`
                : "none",
            }}
          >
            {[current, next].map((char, j) => (
              <span
                key={j}
                style={{
                  display:       "block",
                  height:        `${slotHeight}px`,
                  lineHeight:    `${slotHeight}px`,
                  fontSize,
                  fontFamily,
                  fontWeight:    400,
                  color,
                  letterSpacing: "-0.03em",
                  whiteSpace:    "nowrap",
                }}
              >
                {char}
              </span>
            ))}
          </span>
        </span>
      );
    };

    return (
      <span style={{ whiteSpace: "nowrap", flexShrink: 0 }}>
        {renderSlot(0, "#DA291C", "'Noto Sans SC', sans-serif")}
        {renderSlot(1, "#FFFFFF", "'Noto Sans SC', sans-serif")}
        {renderSlot(2, "#DA291C", "'Noto Sans SC', sans-serif")}
        {renderSlot(3, "#FFFFFF", "'Noto Sans TC', sans-serif")}
      </span>
    );
  };

  /* ── Mobile ── */
  if (isMobile) {
    return (
      <section
        ref={sectionRef}
        style={{
          backgroundColor: "#000000",
          width:           "100%",
          height:          "240px",
          overflow:        "hidden",
          display:         "flex",
          alignItems:      "center",
          justifyContent:  "center",
          paddingBottom:   "40px",
          boxSizing:       "border-box",
        }}
      >
        {chars("120px", 144)}
      </section>
    );
  }

  /* ── Desktop ── */
  return (
    <section
      ref={sectionRef}
      style={{
        backgroundColor: "#000000",
        width:           "100%",
        height:          "821px",
        overflow:        "hidden",
        display:         "flex",
        alignItems:      "center",
        justifyContent:  "center",
        paddingLeft:     "40px",
        paddingRight:    "40px",
        paddingBottom:   "80px",
        boxSizing:       "border-box",
      }}
    >
      {chars("417px", 460)}
    </section>
  );
}
