// U4IClosing — Desktop: 1512×817px / Mobile: same layout, scaled down
// Figma node: 182:1497 (within 182:1477, Brand canvas)
//
// White bg. Text + logo both anchored to bottom with 80px padding.
// Headline bottom-left, SIT logo bottom-right, aligned to same baseline.

import { useIsMobile } from "../../hooks/useIsMobile";

const fontBase: React.CSSProperties = {
  fontFamily: "var(--font-sans), 'IBM Plex Sans', sans-serif",
};

export default function U4IClosing() {
  const isMobile = useIsMobile();

  const fontSize  = isMobile ? 52 : 140;
  const lineHeight = isMobile ? "56px" : "140px";
  const paddingH  = isMobile ? 16 : 64;
  const minHeight = isMobile ? 500 : 817;
  const logoW     = isMobile ? 126 : 251;
  const logoH     = isMobile ? 58 : 116;

  const lineStyle: React.CSSProperties = {
    ...fontBase,
    fontSize,
    lineHeight,
    fontWeight: 700,
    letterSpacing: "-0.03em",
    margin: 0,
    display: "block",
  };

  return (
    <section
      style={{
        backgroundColor: "#ffffff",
        minHeight,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        padding: `0 ${paddingH}px 80px`,
        boxSizing: "border-box",
        width: "100%",
      }}
    >
      {/* Headline — bottom-left */}
      <div>
        <span style={{ ...lineStyle, color: "#1a1a1a" }}>The University</span>
        <span style={{ ...lineStyle, color: "#DA291C" }}>for Industry</span>
      </div>

      {/* SIT logo — bottom-right, same 80px baseline */}
      <img
        src="/images/brand-playbook/sit-logo.png"
        alt="Singapore Institute of Technology"
        style={{
          width: logoW,
          height: logoH,
          objectFit: "contain",
          flexShrink: 0,
        }}
      />
    </section>
  );
}
