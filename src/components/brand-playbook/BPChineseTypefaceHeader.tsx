import React from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPChineseTypefaceHeader — Chinese typeface section divider bar
 *
 * Mirrors BPTypefaceHeader exactly (same black bar, same 24px SemiBold labels,
 * same 128px top padding on desktop) but labels Noto Sans SC and Noto Sans TC.
 *
 * Left:  "Noto Sans SC"
 * Right: "Noto Sans TC"
 */
export default function BPChineseTypefaceHeader() {
  const isMobile = useIsMobile();

  /* ── Mobile: stacked labels ── */
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#000000",
          padding: "48px 24px 0",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <span
          style={{
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontWeight: 600,
            fontSize: "14px",
            lineHeight: "normal",
            color: "#ffffff",
          }}
        >
          Noto Sans SC
        </span>
        <span
          style={{
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontWeight: 600,
            fontSize: "14px",
            lineHeight: "normal",
            color: "#ffffff",
          }}
        >
          Noto Sans TC
        </span>
      </section>
    );
  }

  /* ── Desktop ── */
  return (
    <section
      style={{
        backgroundColor: "#000000",
        maxWidth: "1512px",
        margin: "0 auto",
        boxSizing: "border-box",
        padding: "40px 64px 0",
        display: "flex",
        flexDirection: "row",
        justifyContent: "flex-start",
        alignItems: "flex-start",
        gap: "10px",
        overflow: "hidden",
      }}
    >
      {/* ── Left label: Noto Sans SC ── */}
      <span
        style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontWeight: 600,
          fontSize: "24px",
          lineHeight: "normal",
          color: "#ffffff",
          width: "766px",
          flexShrink: 0,
          whiteSpace: "nowrap",
        }}
      >
        Noto Sans SC
      </span>

      {/* ── Right label: Noto Sans TC ── */}
      <span
        style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontWeight: 600,
          fontSize: "24px",
          lineHeight: "normal",
          color: "#ffffff",
          width: "683px",
          flexShrink: 0,
          whiteSpace: "nowrap",
        }}
      >
        Noto Sans TC
      </span>
    </section>
  );
}
