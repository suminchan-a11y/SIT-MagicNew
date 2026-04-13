import React, { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPTypefaceSpecimen — Giant animated typeface showcase
 *
 * Source: Figma node 160:565 (Magic file)
 * Size: 1512×821px
 *
 * Starts static at "AaAa". When the section enters the viewport,
 * runs a split-flap board cascade through B → C → D → E.
 *
 * CASCADE ORDER (4 positions, one at a time):
 *   1. IBM Plex Sans — uppercase (red)
 *   2. IBM Plex Sans — lowercase (white)
 *   3. IBM Plex Mono — uppercase (red)
 *   4. IBM Plex Mono — lowercase (white)
 *
 * Each position flaps independently; the next waits for the current
 * to finish landing before it begins — like a 4-column departure board
 * updating left to right.
 *
 * FLAP RHYTHM
 * Each character cycles forward through the alphabet to reach the target:
 *   target B → [V W X Y Z A B] at 90 ms/frame.
 * Characters snap instantly (no CSS transition) to mimic a real
 * departure-board panel.
 *
 * RESET: When the section leaves the viewport, all positions reset to "A"/"a"
 * and the animation replays on the next scroll entry.
 */

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";

const FRAME_MS          = 90;   // ms per flap frame
const PAUSE_BETWEEN     = 200;  // ms pause between each of the 4 positions
const PAUSE_NEXT_LETTER = 900;  // ms pause before the next letter cycle begins

/**
 * Build the flap sequence ending on `target`.
 * Looks back 6 characters in the alphabet, then runs forward —
 * creating a natural alphabetical approach:
 *   target B → [V, W, X, Y, Z, A, B]
 *   target C → [W, X, Y, Z, A, B, C]
 */
function buildFlapSequence(target: string): string[] {
  const pool      = /[A-Z]/.test(target) ? UPPER : LOWER;
  const len       = pool.length;          // 26
  const targetIdx = pool.indexOf(target);
  const LOOK_BACK = 6;

  const steps: string[] = [];
  for (let i = LOOK_BACK; i >= 1; i--) {
    steps.push(pool[((targetIdx - i) + len) % len]);
  }
  steps.push(target);
  return steps; // 7 chars → 7 × 90 ms ≈ 630 ms per position
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export default function BPTypefaceSpecimen() {
  const isMobile = useIsMobile();

  /* One state per character position */
  const [sansUpper, setSansUpper] = useState("A");
  const [sansLower, setSansLower] = useState("a");
  const [monoUpper, setMonoUpper] = useState("A");
  const [monoLower, setMonoLower] = useState("a");

  const sectionRef   = useRef<HTMLElement>(null);
  const mountedRef   = useRef(true);
  const runIdRef     = useRef(0);      // increment to cancel current run
  const animatingRef = useRef(false);

  useEffect(() => {
    return () => { mountedRef.current = false; };
  }, []);

  function resetToA() {
    setSansUpper("A");
    setSansLower("a");
    setMonoUpper("A");
    setMonoLower("a");
  }

  async function runAnimation(runId: number) {
    /* ok() returns false if the component unmounted or a new run started */
    const ok = () => mountedRef.current && runIdRef.current === runId;
    const targets = ["B", "C", "D", "E"];

    for (const letter of targets) {
      const up = letter.toUpperCase();
      const lo = letter.toLowerCase();

      /* ── Position 1: IBM Plex Sans — uppercase ── */
      for (const char of buildFlapSequence(up)) {
        if (!ok()) return;
        setSansUpper(char);
        await sleep(FRAME_MS);
      }
      if (!ok()) return;
      await sleep(PAUSE_BETWEEN);

      /* ── Position 2: IBM Plex Sans — lowercase ── */
      for (const char of buildFlapSequence(lo)) {
        if (!ok()) return;
        setSansLower(char);
        await sleep(FRAME_MS);
      }
      if (!ok()) return;
      await sleep(PAUSE_BETWEEN);

      /* ── Position 3: IBM Plex Mono — uppercase ── */
      for (const char of buildFlapSequence(up)) {
        if (!ok()) return;
        setMonoUpper(char);
        await sleep(FRAME_MS);
      }
      if (!ok()) return;
      await sleep(PAUSE_BETWEEN);

      /* ── Position 4: IBM Plex Mono — lowercase ── */
      for (const char of buildFlapSequence(lo)) {
        if (!ok()) return;
        setMonoLower(char);
        await sleep(FRAME_MS);
      }
      if (!ok()) return;
      await sleep(PAUSE_NEXT_LETTER);
    }

    animatingRef.current = false;
  }

  /* IntersectionObserver — starts on entry, resets on exit */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          /* Start a new run only if one isn't already in progress */
          if (!animatingRef.current) {
            animatingRef.current = true;
            const id = ++runIdRef.current;
            runAnimation(id);
          }
        } else {
          /* Section left viewport — cancel run and reset to "A" */
          runIdRef.current++;
          animatingRef.current = false;
          resetToA();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /*
   * No CSS transition on character spans — they must snap instantly,
   * exactly like a mechanical flap panel.
   */
  const chars = (fontSize: string, lineHeight: string) => (
    <span
      style={{
        fontSize,
        lineHeight,
        letterSpacing: "-0.03em",
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      {/* IBM Plex Sans — uppercase red, lowercase white */}
      <span style={{ color: "#DA291C", fontFamily: "'IBM Plex Sans', sans-serif", fontWeight: 600 }}>
        {sansUpper}
      </span>
      <span style={{ color: "#FFFFFF", fontFamily: "'IBM Plex Sans', sans-serif", fontWeight: 600 }}>
        {sansLower}
      </span>

      {/* IBM Plex Mono — uppercase red, lowercase white */}
      <span style={{ color: "#DA291C", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 400 }}>
        {monoUpper}
      </span>
      <span style={{ color: "#FFFFFF", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 400 }}>
        {monoLower}
      </span>
    </span>
  );

  /* ── Mobile ── */
  if (isMobile) {
    return (
      <section
        ref={sectionRef}
        style={{
          backgroundColor: "#000000",
          width: "100%",
          height: "260px",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: "40px",
          boxSizing: "border-box",
        }}
      >
        {chars("200px", "240px")}
      </section>
    );
  }

  /* ── Desktop ── */
  return (
    <section
      ref={sectionRef}
      style={{
        backgroundColor: "#000000",
        width: "100%",
        height: "821px",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: "80px",
        boxSizing: "border-box",
      }}
    >
      {chars("686px", "823px")}
    </section>
  );
}
