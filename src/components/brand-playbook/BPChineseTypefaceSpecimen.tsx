import React from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPChineseTypefaceSpecimen — Giant Chinese typeface showcase
 *
 * Source: Figma node 247:610 (Magic file)
 * Size: 1512×821px — identical height to BPTypefaceSpecimen
 *
 * Displays "黑体黑體" (Heiti in Simplified + Traditional Chinese):
 *   黑 — Noto Sans SC, red  (#DA291C)
 *   体 — Noto Sans SC, white (#FFFFFF)
 *   黑 — Noto Sans SC, red  (#DA291C)
 *   體 — Noto Sans TC, white (#FFFFFF)   ← TC for correct traditional glyph
 *
 * Figma specs:
 *   Font size: 417px  |  Line height: 460px  |  Letter spacing: -0.03em
 *   Padding: 40px L/R, 80px bottom, centred vertically
 *   The text node overflows the frame width — container clips with overflow:hidden.
 */
export default function BPChineseTypefaceSpecimen() {
  const isMobile = useIsMobile();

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
      {/* 黑体 — Simplified Chinese (Noto Sans SC) */}
      <span style={{ color: "#DA291C", fontFamily: "'Noto Sans SC', sans-serif", fontWeight: 400 }}>
        黑
      </span>
      <span style={{ color: "#FFFFFF", fontFamily: "'Noto Sans SC', sans-serif", fontWeight: 400 }}>
        体
      </span>

      {/* 黑體 — Traditional Chinese (Noto Sans SC + TC) */}
      <span style={{ color: "#DA291C", fontFamily: "'Noto Sans SC', sans-serif", fontWeight: 400 }}>
        黑
      </span>
      <span style={{ color: "#FFFFFF", fontFamily: "'Noto Sans TC', sans-serif", fontWeight: 400 }}>
        體
      </span>
    </span>
  );

  /* ── Mobile ── */
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#000000",
          width: "100%",
          height: "240px",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: "40px",
          boxSizing: "border-box",
        }}
      >
        {chars("120px", "144px")}
      </section>
    );
  }

  /* ── Desktop ── */
  return (
    <section
      style={{
        backgroundColor: "#000000",
        width: "100%",
        height: "821px",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        paddingLeft: "40px",
        paddingRight: "40px",
        paddingBottom: "80px",
        boxSizing: "border-box",
      }}
    >
      {chars("417px", "460px")}
    </section>
  );
}
