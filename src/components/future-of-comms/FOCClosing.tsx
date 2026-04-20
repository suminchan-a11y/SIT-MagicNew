// FOCClosing — "This is the future of communication" footer
// Mirrors BPClosing layout: white bg, text bottom-left, SIT logo bottom-right.
// 140px / 140px line-height / -3% letter-spacing / IBM Plex Sans 600.

import { useIsMobile } from "../../hooks/useIsMobile";

const fontFamily = "'IBM Plex Sans', system-ui, sans-serif";

export default function FOCClosing() {
  const isMobile = useIsMobile();

  const fontSize   = isMobile ? 52 : 140;
  const lineHeight = isMobile ? "56px" : "140px";
  const paddingH   = isMobile ? 20 : 64;
  const minHeight  = isMobile ? 500 : 817;
  const logoW      = isMobile ? 126 : 251;
  const logoH      = isMobile ? 58 : 116;

  const lineStyle: React.CSSProperties = {
    fontFamily,
    fontSize,
    lineHeight,
    fontWeight: 600,
    letterSpacing: "-0.03em",
    color: "#1a1a1a",
    margin: 0,
    display: "block",
    whiteSpace: "nowrap",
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
        <span style={lineStyle}>This is the</span>
        <span style={lineStyle}>future of</span>
        <span style={{ ...lineStyle, color: "#DA291C" }}>communication.</span>
      </div>

      {/* SIT logo — bottom-right, aligned to same baseline */}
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
