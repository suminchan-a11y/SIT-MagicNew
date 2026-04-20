// FOCPillars — "Three pillars" section
// Figma node: 224:198 (within 188:1593, Brand canvas)
//
// White bg, section heading + 3-column grid.
// Cols: Ai powered capabilities / Omnichannel experiences / CRM
// Scroll reveal: IntersectionObserver, one-shot, staggered fade-up per element.

import { useEffect, useRef, useState } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

const font: React.CSSProperties = {
  fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
  color: "#242424",
};

const pillars = [
  {
    title: "AI Powered Capabilities",
    body: "Hyper-personalised content and experiences based on customer profiles. Proactive communications at scale through AI agents. Data-driven insights that continuously optimise communication strategy.",
    width: 373,
    bodySize: 16,
  },
  {
    title: "Omnichannel Experiences",
    body: "A digital ecosystem that integrates all communication channels. Consistent and seamless experience across every touchpoint. Personalised and targeted communications that meet users where they are.",
    width: 394,
    bodySize: 16,
  },
  {
    title: "CRM",
    body: "A unified customer view centralises digital interaction history with customer data. Targeted digital engagements use customer segmentation across the lifecycle.",
    width: 357,
    bodySize: 18,
  },
];

const ease = "cubic-bezier(0.25, 0.1, 0.1, 1)";

// Returns inline style for a reveal item — hidden before trigger, visible after.
function revealStyle(revealed: boolean, delay: number): React.CSSProperties {
  return {
    opacity:    revealed ? 1 : 0,
    transform:  revealed ? "translateY(0)" : "translateY(40px)",
    transition: revealed ? `opacity 1.0s ${ease} ${delay}s, transform 1.0s ${ease} ${delay}s` : "none",
  };
}

export default function FOCPillars() {
  const isMobile  = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (isMobile) {
    return (
      <section
        ref={sectionRef}
        style={{
          backgroundColor: "#ffffff",
          padding: "40px 20px 56px",
          boxSizing: "border-box",
          width: "100%",
        }}
      >
        <h2
          style={{
            ...font,
            fontSize: 20,
            fontWeight: 500,
            lineHeight: "28px",
            margin: "0 0 24px",
            ...revealStyle(revealed, 0),
          }}
        >
          What Are The Three Pillars?
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
          {pillars.map((p, i) => (
            <div key={p.title} style={revealStyle(revealed, 0.15 + i * 0.15)}>
              <p
                style={{
                  ...font,
                  fontSize: 22,
                  fontWeight: 500,
                  letterSpacing: "-0.03em",
                  margin: "0 0 12px",
                }}
              >
                {p.title}
              </p>
              <p
                style={{
                  ...font,
                  fontSize: 15,
                  fontWeight: 400,
                  lineHeight: "24px",
                  margin: 0,
                }}
              >
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // Desktop
  return (
    <section
      ref={sectionRef}
      style={{
        backgroundColor: "#ffffff",
        padding: "40px 64px 80px",
        boxSizing: "border-box",
        width: "100%",
      }}
    >
      {/* Heading */}
      <h2
        style={{
          ...font,
          fontSize: 24,
          fontWeight: 600,
          margin: "0 0 24px",
          ...revealStyle(revealed, 0),
        }}
      >
        What Are The Three Pillars?
      </h2>

      {/* 3-column row — equal flex columns, responsive */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          gap: 64,
          alignItems: "flex-start",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {pillars.map((p, i) => (
          <div
            key={p.title}
            style={{
              flex: 1,
              minWidth: 0,
              ...revealStyle(revealed, 0.15 + i * 0.15),
            }}
          >
            <p
              style={{
                ...font,
                fontSize: 24,
                fontWeight: 400,
                letterSpacing: "-0.03em",
                margin: "0 0 8px",
              }}
            >
              {p.title}
            </p>
            <p
              style={{
                ...font,
                fontSize: p.bodySize,
                fontWeight: 400,
                margin: 0,
                lineHeight: "1.6",
              }}
            >
              {p.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
