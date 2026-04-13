// U4IDownloadBar — Desktop: 1512×126px / Mobile: same, smaller padding
// Figma node: 205:1828 (within 182:1477, Brand canvas)
//
// Warm grey bg, single red "Download IBM Plex Sans" CTA right-aligned.

import { useIsMobile } from "../../hooks/useIsMobile";

const fontBase: React.CSSProperties = {
  fontFamily: "var(--font-sans), 'IBM Plex Sans', sans-serif",
};

export default function U4IDownloadBar() {
  const isMobile = useIsMobile();

  const buttonStyle: React.CSSProperties = {
    ...fontBase,
    fontSize: 16,
    fontWeight: 600,
    color: "#ffffff",
    backgroundColor: "#DA291C",
    padding: "12px 20px",
    borderRadius: 4,
    textDecoration: "none",
    display: "inline-block",
    letterSpacing: "0.01em",
    whiteSpace: "nowrap",
  };

  return (
    <section
      style={{
        backgroundColor: "#F4F2EF",
        height: isMobile ? 80 : 126,
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        padding: `0 ${isMobile ? 16 : 64}px`,
        boxSizing: "border-box",
        width: "100%",
      }}
    >
      <a
        href="https://fonts.google.com/specimen/IBM+Plex+Sans"
        target="_blank"
        rel="noopener noreferrer"
        style={buttonStyle}
      >
        Download IBM Plex Sans
      </a>
    </section>
  );
}
