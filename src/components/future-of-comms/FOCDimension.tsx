// FOCDimension — "Five Dimensions of SIT Communication" header bar
// Figma node: 308:1147
//
// Two-column horizontal layout — heading left (683px), body right.
// Black background, white text. Padding 128px top, 64px sides, 0 bottom.

import { useIsMobile } from "../../hooks/useIsMobile";

const font: React.CSSProperties = {
  fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
};

export default function FOCDimension() {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#000000",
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
            color: "#ffffff",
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
            color: "#ffffff",
            margin: 0,
          }}
        >
          From individual experience to institutional governance — each dimension
          shapes how SIT communicates, and how effectively that communication lands.
        </p>
      </section>
    );
  }

  // Desktop — matches Figma 308:1147
  return (
    <section
      style={{
        backgroundColor: "#000000",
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
          color: "#ffffff",
          margin: 0,
          width: 683,
          flexShrink: 0,
        }}
      >
        Five Dimensions of SIT Communication
      </h2>

      {/* Right: body text */}
      <p
        style={{
          ...font,
          fontSize: 24,
          fontWeight: 400,
          color: "#ffffff",
          margin: 0,
          flex: 1,
        }}
      >
        From individual experience to institutional governance — each dimension
        shapes how SIT communicates, and how effectively that communication lands.
      </p>
    </section>
  );
}
