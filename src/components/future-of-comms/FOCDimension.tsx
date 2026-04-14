// FOCDimension — "Dimension" intro bar
// Figma node: 224:218 (within 188:1593, Brand canvas)
//
// LEARNERS active = black bg, white text, white outline toggle.
// INDUSTRY active = white bg, black text, black outline toggle.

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

  const active = activeTab ?? localTab;
  const isIndustry = active === "INDUSTRY";
  const bg        = isIndustry ? "#ffffff" : "#000000";
  const textColor = isIndustry ? "#000000" : "#ffffff";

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
            fontSize: 52,
            fontWeight: 500,
            lineHeight: "52px",
            color: textColor,
            margin: "0 0 16px",
          }}
        >
          Dimension
        </h2>
        <p
          style={{
            ...font,
            fontSize: 16,
            fontWeight: 400,
            lineHeight: "22px",
            color: textColor,
            margin: "0 0 32px",
          }}
        >
          To turn these capabilities into action, we mapped everything that needs
          to happen across five dimensions of SIT's ecosystem.
        </p>

        <Toggle tabs={tabs} active={active} onTab={handleTab} textColor={textColor} />
      </section>
    );
  }

  // Desktop
  return (
    <section
      style={{
        backgroundColor: bg,
        padding: "80px 64px 0",
        boxSizing: "border-box",
        width: "100%",
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
      }}
    >
      {/* Left: heading + body — max 503px */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          maxWidth: 503,
        }}
      >
        <h2
          style={{
            ...font,
            fontSize: 80,
            fontWeight: 500,
            lineHeight: "80px",
            color: textColor,
            margin: 0,
            letterSpacing: 0,
          }}
        >
          Dimension
        </h2>
        <p
          style={{
            ...font,
            fontSize: 24,
            fontWeight: 400,
            lineHeight: "28px",
            color: textColor,
            margin: 0,
          }}
        >
          To turn these capabilities into action, we mapped everything that
          needs to happen across five dimensions of SIT's ecosystem.
        </p>
      </div>

      {/* Bottom-right: toggle */}
      <Toggle tabs={tabs} active={active} onTab={handleTab} textColor={textColor} />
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
