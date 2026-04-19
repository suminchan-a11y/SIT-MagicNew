// U4IManifestoHero — Static white hero section
// White background, headline top-left, 128px top padding, 80px bottom padding.

import { useIsMobile } from "../../hooks/useIsMobile";

const SANS = "'IBM Plex Sans', sans-serif";
const RED  = "#DA291C";

export default function U4IManifestoHero() {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#ffffff",
          padding: "64px 24px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <h1
          style={{
            fontFamily: SANS,
            fontSize: 36,
            lineHeight: "44px",
            fontWeight: 600,
            color: "#1a1a1a",
            margin: 0,
            letterSpacing: "-0.04em",
          }}
        >
          Building our future,<br />
          as the University<br />
          for{" "}
          <span
            style={{
              display: "inline-block",
              backgroundColor: RED,
              color: "#ffffff",
              padding: "0 8px",
              transform: "rotate(-1deg) translateY(3%)",
              transformOrigin: "left bottom",
              verticalAlign: "middle",
            }}
          >
            Industry.
          </span>
        </h1>
      </section>
    );
  }

  return (
    <section
      style={{
        backgroundColor: "#ffffff",
        padding: "128px 64px 128px",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <h1
        style={{
          fontFamily: SANS,
          fontSize: 120,
          lineHeight: "130px",
          fontWeight: 600,
          color: "#1a1a1a",
          margin: 0,
          letterSpacing: "-0.04em",
        }}
      >
        Building our future,<br />
        as the University<br />
        for{" "}
        <span
          style={{
            display: "inline-block",
            backgroundColor: RED,
            color: "#ffffff",
            padding: "0 16px",
            transform: "rotate(-1deg)",
            transformOrigin: "left bottom",
            verticalAlign: "middle",
          }}
        >
          Industry.
        </span>
      </h1>
    </section>
  );
}
