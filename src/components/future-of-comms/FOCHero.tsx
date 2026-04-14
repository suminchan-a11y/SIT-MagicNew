// FOCHero — Future of Communications Hero
// Figma node: 188:1594 (within 188:1593, Brand canvas)
//
// White bg, large display heading with "conversation" in red block,
// body text paragraph below, 1px rule at the bottom.

import { useIsMobile } from "../../hooks/useIsMobile";

const fontBase: React.CSSProperties = {
  fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
};

export default function FOCHero() {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <section
        style={{
          backgroundColor: "#ffffff",
          padding: "48px 20px 40px",
          boxSizing: "border-box",
          width: "100%",
        }}
      >
        <h1
          style={{
            ...fontBase,
            fontSize: 52,
            lineHeight: "56px",
            fontWeight: 700,
            color: "#1a1a1a",
            margin: "0 0 32px",
            letterSpacing: "-0.03em",
          }}
        >
          Connect Through
          <br />
          Impactful
          <br />
          <span
            style={{
              display: "inline",
              backgroundColor: "#DA291C",
              color: "#ffffff",
              padding: "2px 8px 6px",
            }}
          >
            Conversation.
          </span>
        </h1>

        <p
          style={{
            ...fontBase,
            fontSize: 16,
            lineHeight: "26px",
            fontWeight: 400,
            color: "#1a1a1a",
            margin: 0,
          }}
        >
          Make SIT the best-in-the-world for how a university is experienced —
          where every learner, partner, staff member, and guest is seamlessly
          connected through one intelligent ecosystem, proving the University for
          Industry doesn't just teach the future, it runs on it.
        </p>

        <div
          style={{
            height: 1,
            backgroundColor: "#e0e0e0",
            marginTop: 40,
          }}
        />
      </section>
    );
  }

  // Desktop: matches 1512×840 Figma frame
  return (
    <section
      style={{
        backgroundColor: "#ffffff",
        padding: "96px 80px 0",
        boxSizing: "border-box",
        width: "100%",
      }}
    >
      <h1
        style={{
          ...fontBase,
          fontSize: 140,
          lineHeight: "140px",
          fontWeight: 700,
          color: "#1a1a1a",
          margin: "0 0 48px",
          letterSpacing: "-0.03em",
        }}
      >
        Connect Through
        <br />
        Impactful
        <br />
        <span
          style={{
            display: "inline-block",
            backgroundColor: "#DA291C",
            color: "#ffffff",
            padding: "4px 12px 10px",
            transform: "rotate(-1deg)",
            transformOrigin: "left center",
            verticalAlign: "middle",
          }}
        >
          Conversation.
        </span>
      </h1>

      <p
        style={{
          ...fontBase,
          fontSize: 24,
          lineHeight: "28px",
          fontWeight: 400,
          letterSpacing: "-0.02em",
          color: "#1a1a1a",
          margin: "0 0 96px",
          maxWidth: 720,
        }}
      >
        Make SIT the best-in-the-world for how a university is experienced —
        where every learner, partner, staff member, and guest is seamlessly
        connected through one intelligent ecosystem, proving the University for
        Industry doesn't just teach the future, it runs on it.
      </p>

      {/* Break out of the 80px section padding to center a 1384px line */}
      <div style={{ margin: "0 -80px" }}>
        <div
          style={{
            height: 0.5,
            backgroundColor: "#8C8C8C",
            width: 1384,
            margin: "0 auto",
          }}
        />
      </div>
    </section>
  );
}
