// FOCDimension — "Five Dimensions of SIT Communication" header bar
// Figma node: 308:1147
//
// Layout: two-column horizontal — heading left (683px), body right (660px).
// Padding: 128px top, 64px sides, 0 bottom. Top-aligned. Gap 10px.
// LEARNERS active = black bg, white text.
// INDUSTRY active = white bg, black text.

import { useState } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

const font: React.CSSProperties = {
  fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
};

export type ActiveTab = "LEARNERS" | "INDUSTRY";

interface Props {
  activeTab?: ActiveTab;
  onTabChange?: (tab: ActiveTab) => void;
}

export default function FOCDimension({ activeTab, onTabChange }: Props = {}) {
  const [localTab, setLocalTab] = useState<ActiveTab>("LEARNERS");
  const isMobile = useIsMobile();

  const active     = activeTab ?? localTab;
  const isIndustry = active === "INDUSTRY";
  const bg         = isIndustry ? "#ffffff" : "#000000";
  const textColor  = isIndustry ? "#000000" : "#ffffff";

  function handleTab(tab: ActiveTab) {
    setLocalTab(tab);
    onTabChange?.(tab);
  }

  const tabs: ActiveTab[] = ["LEARNERS", "INDUSTRY"];

  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: bg,
          padding: "48px 20px 32px",
          boxSizing: "border-box",
          width: "100%",
        }}
      >
        <h2
          style={{
            ...font,
            fontSize: 32,
            fontWeight: 500,
            lineHeight: "40px",
            color: textColor,
            margin: "0 0 16px",
          }}
        >
          Five Dimensions of SIT Communication
        </h2>
        <p
          style={{
            ...font,
            fontSize: 16,
            fontWeight: 400,
            lineHeight: "24px",
            color: textColor,
            margin: "0 0 32px",
          }}
        >
          From individual experience to institutional governance — each dimension
          shapes how SIT communicates, and how effectively that communication lands.
        </p>

        <Toggle tabs={tabs} active={active} onTab={handleTab} textColor={textColor} />
      </section>
    );
  }

  // Desktop — matches Figma 308:1147
  return (
    <section
      style={{
        backgroundColor: bg,
        padding: "128px 64px 0",
        boxSizing: "border-box",
        width: "100%",
        display: "flex",
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
      }}
    >
      {/* Left: heading — 683px fixed */}
      <h2
        style={{
          ...font,
          fontSize: 40,
          fontWeight: 500,
          lineHeight: "48px",
          color: textColor,
          margin: 0,
          width: 683,
          flexShrink: 0,
        }}
      >
        Five Dimensions of SIT Communication
      </h2>

      {/* Right: body text + toggle */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 32,
          flex: 1,
        }}
      >
        <p
          style={{
            ...font,
            fontSize: 24,
            fontWeight: 400,
            color: textColor,
            margin: 0,
          }}
        >
          From individual experience to institutional governance — each dimension
          shapes how SIT communicates, and how effectively that communication lands.
        </p>

        <Toggle tabs={tabs} active={active} onTab={handleTab} textColor={textColor} />
      </div>
    </section>
  );
}

// ── Toggle ───────────────────────────────────────────────────────────────────
function Toggle({
  tabs,
  active,
  onTab,
  textColor,
}: {
  tabs: ActiveTab[];
  active: ActiveTab;
  onTab: (t: ActiveTab) => void;
  textColor: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        padding: 8,
        borderRadius: 4,
      }}
    >
      {tabs.map((tab) => {
        const isActive = tab === active;
        return (
          <button
            key={tab}
            onClick={() => onTab(tab)}
            style={{
              fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
              fontSize: 16,
              fontWeight: 500,
              lineHeight: "24px",
              letterSpacing: "0.03em",
              cursor: "pointer",
              border: "none",
              borderRadius: 4,
              padding: isActive ? "8px 16px" : "8px 0",
              transition: "background 0.2s, color 0.2s, outline 0.2s",
              backgroundColor: "transparent",
              color: textColor,
              ...(isActive
                ? { outline: `1px solid ${textColor}` }
                : { opacity: 0.6 }),
            }}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
}
