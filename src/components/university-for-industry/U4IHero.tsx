// U4IHero — Desktop: 1512×688px / Mobile: scaled down
// Figma node: 205:1824 (within 182:1477, Brand canvas)
//
// White bg, "Our manifesto" label top-left, headline pushed to bottom.
// "Industry" on line 3 has a red (#DA291C) box with white text inside.

import { useIsMobile } from "../../hooks/useIsMobile";

const fontBase: React.CSSProperties = {
  fontFamily: "var(--font-sans), 'IBM Plex Sans', sans-serif",
};

const labelStyle: React.CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 12,
  fontWeight: 400,
  color: "#8C8C8C",
  letterSpacing: "0.1em",
  textTransform: "uppercase",
};

export default function U4IHero() {
  const isMobile = useIsMobile();

  // ── Mobile ────────────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#ffffff",
          padding: "32px 16px 48px",
          width: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          minHeight: 420,
        }}
      >
        {/* Label */}
        <span style={labelStyle}>Our manifesto</span>

        {/* Headline — pushed to bottom */}
        <h1
          style={{
            ...fontBase,
            fontSize: 48,
            lineHeight: "56px",
            fontWeight: 700,
            color: "#242424",
            margin: "auto 0 0 0",
            letterSpacing: "-0.04em",
          }}
        >
          Building our future,<br />
          as the University<br />
          for{" "}
          <span
            style={{
              display: "inline-block",
              backgroundColor: "#DA291C",
              color: "#ffffff",
              padding: "4px 10px",
              transform: "rotate(-1deg)",
              transformOrigin: "left bottom",
              verticalAlign: "middle",
            }}
          >
            Industry
          </span>
        </h1>
      </section>
    );
  }

  // ── Desktop: 1512×688px ───────────────────────────────────────────────────
  return (
    <section
      style={{
        backgroundColor: "#ffffff",
        padding: "40px 64px 80px",
        width: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        minHeight: 688,
      }}
    >
      {/* Label — top-left */}
      <span style={labelStyle}>Our manifesto</span>

      {/* Headline — pushed to bottom */}
      <h1
        style={{
          ...fontBase,
          fontSize: 140,
          lineHeight: "160px",
          fontWeight: 700,
          color: "#242424",
          margin: "auto 0 0 0",
          letterSpacing: "-0.04em",
        }}
      >
        Building our future,<br />
        as the University<br />
        for{" "}
        <span
          style={{
            display: "inline-block",
            backgroundColor: "#DA291C",
            color: "#ffffff",
            width: 553,
            height: 145,
            lineHeight: "145px",
            paddingLeft: 12,
            boxSizing: "border-box",
            transform: "rotate(-1deg)",
            transformOrigin: "left bottom",
            verticalAlign: "middle",
          }}
        >
          Industry
        </span>
      </h1>
    </section>
  );
}
