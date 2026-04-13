import React, { useState, useCallback } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

/**
 * BPSecondaryColourPalette — 5-row × 4-swatch secondary colour grid
 *
 * Source: Figma node 167:996 (Magic file / Brand page)
 * Size: 1512×1000px
 *
 * Per row: 4 swatches × 378px wide × 200px tall, horizontal flex.
 *
 * Swatch 1 (100% shade):
 *   - bg = dark colour
 *   - IBM Plex Mono 14px white text at top-left: CMYK / RGB / HEX / PANTONE
 *
 * Swatch 2 (75% named tint):
 *   - bg = mid-tint
 *   - IBM Plex Sans 24px/500 colour name at BOTTOM-left
 *   - Text colour = the 100% shade colour (e.g. #912F46 for "Promise Pink")
 *
 * Swatches 3 & 4 (50% / 25% tints):
 *   - Plain solid colour, no text
 *
 * Click any swatch to copy its HEX. "Copied!" badge for 1.5 s.
 */

/* ── Data ── */

interface SwatchDef {
  id: string;
  hex: string;
  /* Text inside the swatch. null = plain block, no text. */
  content:
    | { type: "specs"; lines: string[] }             // 100% dark swatch
    | { type: "name"; label: string; color: string } // 75% named tint
    | { type: "shade"; label: string };              // 50% / 25% tint
}

interface RowDef {
  id: string;
  swatches: SwatchDef[];
}

const ROWS: RowDef[] = [
  {
    id: "burgundy",
    swatches: [
      {
        id: "burgundy-100",
        hex: "#912F46",
        content: {
          type: "specs",
          lines: [
            "CMYK 0, 68, 52, 43",
            "RGB 145, 47, 70",
            "HEX/HTML #912F46",
            "PANTONE 7637 C",
          ],
        },
      },
      {
        id: "burgundy-75",
        hex: "#FABBC8",
        content: { type: "name", label: "Promise Pink", color: "#912F46" },
      },
      { id: "burgundy-50", hex: "#FCD6DE", content: { type: "shade", label: "50%" } },
      { id: "burgundy-25", hex: "#FDE9EE", content: { type: "shade", label: "25%" } },
    ],
  },
  {
    id: "steelblue",
    swatches: [
      {
        id: "steelblue-100",
        hex: "#425563",
        content: {
          type: "specs",
          lines: [
            "CMYK 33, 14, 0, 61",
            "RGB 66, 85, 99",
            "HEX/HTML #425563",
            "PANTONE 7545 C",
          ],
        },
      },
      {
        id: "steelblue-75",
        hex: "#B9D9EB",
        content: { type: "name", label: "Horizon Blue", color: "#425563" },
      },
      { id: "steelblue-50", hex: "#D6EAF4", content: { type: "shade", label: "50%" } },
      { id: "steelblue-25", hex: "#EBF5FA", content: { type: "shade", label: "25%" } },
    ],
  },
  {
    id: "gold",
    swatches: [
      {
        id: "gold-100",
        hex: "#897A27",
        content: {
          type: "specs",
          lines: [
            "CMYK 0, 11, 72, 46",
            "RGB 137, 122, 39",
            "HEX/HTML #897A27",
          ],
        },
      },
      {
        id: "gold-75",
        hex: "#F2F0A1",
        content: { type: "name", label: "Rise Yellow", color: "#897A27" },
      },
      { id: "gold-50", hex: "#F7F6C8", content: { type: "shade", label: "50%" } },
      { id: "gold-25", hex: "#FBFBE4", content: { type: "shade", label: "25%" } },
    ],
  },
  {
    id: "purple",
    swatches: [
      {
        id: "purple-100",
        hex: "#535486",
        content: {
          type: "specs",
          lines: [
            "CMYK 38, 37, 0, 47",
            "RGB 83, 84, 134",
            "HEX/HTML #535486",
            "PANTONE 7673 C",
          ],
        },
      },
      {
        id: "purple-75",
        hex: "#B6B8DC",
        content: { type: "name", label: "Vision Purple", color: "#535486" },
      },
      { id: "purple-50", hex: "#D5D6EB", content: { type: "shade", label: "50%" } },
      { id: "purple-25", hex: "#EAEAF5", content: { type: "shade", label: "25%" } },
    ],
  },
  {
    id: "forest",
    swatches: [
      {
        id: "forest-100",
        hex: "#44693D",
        content: {
          type: "specs",
          lines: [
            "CMYK 35, 0, 42, 59",
            "RGB 68, 105, 61",
            "HEX/HTML #44693D",
            "PANTONE 7743 C",
          ],
        },
      },
      {
        id: "forest-75",
        hex: "#B9DCD2",
        content: { type: "name", label: "Flourish Green", color: "#44693D" },
      },
      { id: "forest-50", hex: "#D6EDE6", content: { type: "shade", label: "50%" } },
      { id: "forest-25", hex: "#EBF6F2", content: { type: "shade", label: "25%" } },
    ],
  },
];

/* ── Checkmark icon ── */
const Check = ({ color }: { color: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path d="M5 13l4 4L19 7" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ── Single swatch cell ── */
interface SwatchCellProps {
  def: SwatchDef;
  height: number;
  copied: boolean;
  onCopy: () => void;
  style?: React.CSSProperties;
}

function SwatchCell({ def, height, copied, onCopy, style }: SwatchCellProps) {
  const { hex, content } = def;
  const isSpecs = content?.type === "specs";
  const isName  = content?.type === "name";

  return (
    <div
      onClick={onCopy}
      role="button"
      tabIndex={0}
      aria-label={`Copy ${isName ? (content as { type: "name"; label: string; color: string }).label : hex}`}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onCopy(); }}
      style={{
        position: "relative",
        backgroundColor: hex,
        height: `${height}px`,
        cursor: "pointer",
        userSelect: "none",
        overflow: "hidden",
        ...style,
      }}
    >
      {/* Hover overlay */}
      <div
        className="sc-hover"
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0)",
          transition: "background-color 0.18s ease",
          pointerEvents: "none",
        }}
      />

      {/* Specs block — top-left, IBM Plex Mono 14px white */}
      {isSpecs && !copied && (
        <div
          style={{
            position: "absolute",
            top: "24px",
            left: "24px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            pointerEvents: "none",
          }}
        >
          {(content as { type: "specs"; lines: string[] }).lines.map((line, i) => (
            <span
              key={i}
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontWeight: 400,
                fontSize: "14px",
                lineHeight: "18px",
                color: "#FFFFFF",
                whiteSpace: "nowrap",
              }}
            >
              {line}
            </span>
          ))}
        </div>
      )}

      {/* "Copied!" on dark swatch */}
      {isSpecs && copied && (
        <div
          style={{
            position: "absolute",
            top: "24px",
            left: "24px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            pointerEvents: "none",
          }}
        >
          <Check color="#FFFFFF" />
          <span
            style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontWeight: 500,
              fontSize: "18px",
              color: "#FFFFFF",
            }}
          >
            Copied!
          </span>
        </div>
      )}

      {/* Named tint label — bottom-left, IBM Plex Sans 24px/500 */}
      {isName && (
        <div
          style={{
            position: "absolute",
            bottom: "24px",
            left: "24px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            pointerEvents: "none",
          }}
        >
          {copied && <Check color={(content as { type: "name"; label: string; color: string }).color} />}
          <span
            style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontWeight: 500,
              fontSize: "24px",
              lineHeight: "33px",
              color: copied
                ? (content as { type: "name"; label: string; color: string }).color
                : (content as { type: "name"; label: string; color: string }).color,
            }}
          >
            {copied ? "Copied!" : (content as { type: "name"; label: string; color: string }).label}
          </span>
        </div>
      )}

      {/* Shade tint — percentage label at bottom-left, "Copied!" on click */}
      {content?.type === "shade" && (
        <div
          style={{
            position: "absolute",
            bottom: "24px",
            left: "24px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            pointerEvents: "none",
          }}
        >
          {copied && <Check color="#242424" />}
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontWeight: 400,
              fontSize: "14px",
              lineHeight: "18px",
              color: "#242424",
            }}
          >
            {copied ? "Copied!" : (content as { type: "shade"; label: string }).label}
          </span>
        </div>
      )}

      <style>{`
        [role="button"]:hover .sc-hover {
          background-color: rgba(0,0,0,0.05) !important;
        }
      `}</style>
    </div>
  );
}

/* ── Main component ── */
export default function BPSecondaryColourPalette() {
  const isMobile = useIsMobile();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copy = useCallback((id: string, hex: string) => {
    navigator.clipboard.writeText(hex).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }, []);

  /* ── Mobile — 4 compact swatches per row, no text on small sizes ── */
  if (isMobile) {
    return (
      <section style={{ width: "100%", backgroundColor: "#FFFFFF" }}>
        {ROWS.map((row) => (
          <div key={row.id} style={{ display: "flex", width: "100%" }}>
            {row.swatches.map((def) => (
              <SwatchCell
                key={def.id}
                def={def}
                height={100}
                copied={copiedId === def.id}
                onCopy={() => copy(def.id, def.hex)}
                style={{ flex: 1 }}
              />
            ))}
          </div>
        ))}
      </section>
    );
  }

  /* ── Desktop — 5 rows × 4 swatches, each 1fr × 200px ── */
  return (
    <section style={{ width: "100%", backgroundColor: "#FFFFFF" }}>
      {ROWS.map((row) => (
        <div
          key={row.id}
          style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}
        >
          {row.swatches.map((def) => (
            <SwatchCell
              key={def.id}
              def={def}
              height={200}
              copied={copiedId === def.id}
              onCopy={() => copy(def.id, def.hex)}
            />
          ))}
        </div>
      ))}
    </section>
  );
}
