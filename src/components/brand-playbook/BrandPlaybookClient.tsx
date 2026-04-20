import React, { useState } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";
import BPHero from "./BPHero";
import BPWhatWeStandFor from "./BPWhatWeStandFor";
import BPTypefaceHeader from "./BPTypefaceHeader";
import BPTypefaceSpecimen from "./BPTypefaceSpecimen";
import BPFontWeightBar from "./BPFontWeightBar";
import BPTypefaceCarousel from "./BPTypefaceCarousel";
import BPImpactHero from "./BPImpactHero";
import BPMissionStatement from "./BPMissionStatement";
import BPColourGuide from "./BPColourGuide";
import BPSecondaryColourPalette from "./BPSecondaryColourPalette";
import BPRotatingCube from "./BPRotatingCube";
import BPIndustryStatement from "./BPIndustryStatement";
import BPChineseTypefaceHeader from "./BPChineseTypefaceHeader";
import BPChineseTypefaceSpecimen from "./BPChineseTypefaceSpecimen";
import BPFocusMark from "./BPFocusMark";
import BPFocusMarkInfo from "./BPFocusMarkInfo";
import BPInstagramShowcase from "./BPInstagramShowcase";
import BPPhoneMockup from "./BPPhoneMockup";
import BPClosing from "./BPClosing";

/**
 * BrandPlaybookClient — wrapper that owns lifted state for the brand playbook page.
 *
 * sansFontWeight, monoFontWeight, and activeTypeface are lifted here so that
 * BPFontWeightBar (the slider) and BPTypefaceCarousel share a single source of truth.
 *
 * Used with client:load in brand.astro.
 */
export default function BrandPlaybookClient() {
  const isMobile = useIsMobile();
  /* Default 500 (Medium) matches the Figma character set specimen weight */
  const [sansFontWeight, setSansFontWeight] = useState(500);
  const [monoFontWeight, setMonoFontWeight] = useState(400);
  const [notoScFontWeight, setNotoScFontWeight] = useState(500);
  const [notoTcFontWeight, setNotoTcFontWeight] = useState(500);
  const [activeTypeface, setActiveTypeface] = useState<"sans" | "mono" | "noto-sc" | "noto-tc">("sans");

  return (
    <main
      style={{
        fontFamily: "'IBM Plex Sans', sans-serif",
        backgroundColor: "#FFFFFF",
        minHeight: "100vh",
        overflowX: "hidden",
      }}
    >
      {/* ── Section 1: Hero ── */}
      <BPHero />

      {/* ── Section 2: Hero Image ── */}
      <div style={{ overflow: "hidden", width: "100%", height: isMobile ? "280px" : "868px" }}>
        <img
          src="/images/brand-playbook/hero-image-gemini.png"
          alt="SIT students collaborating with industry — applied learning in action"
          style={{
            display:        "block",
            width:          "100%",
            height:         "100%",
            objectFit:      "cover",
            objectPosition: "center",
            transform:      "scale(1.15)",
          }}
        />
      </div>

      {/* ── Section 3: What We Stand For ── */}
      <BPWhatWeStandFor />

      {/* ── Section 4: Typeface Header ── */}
      <BPTypefaceHeader />

      {/* ── Section 5: Typeface Specimen — giant "Aa01" ── */}
      <BPTypefaceSpecimen />

      {/* ── Section 6: Chinese Typeface Header — Noto Sans SC / Noto Sans TC ── */}
      <BPChineseTypefaceHeader />

      {/* ── Section 7: Chinese Typeface Specimen — giant "黑体黑體" ── */}
      <BPChineseTypefaceSpecimen />

      {/* ── Section 8: Font Weight Slider + Download Button ── */}
      <BPFontWeightBar
        weight={sansFontWeight}
        onWeightChange={setSansFontWeight}
        monoWeight={monoFontWeight}
        onMonoWeightChange={setMonoFontWeight}
        notoScWeight={notoScFontWeight}
        onNotoScWeightChange={setNotoScFontWeight}
        notoTcWeight={notoTcFontWeight}
        onNotoTcWeightChange={setNotoTcFontWeight}
        activeTypeface={activeTypeface}
      />

      {/* ── Section 9: Typeface Carousel — IBM Plex Sans / Mono, left/right arrows ── */}
      <BPTypefaceCarousel
        fontWeight={sansFontWeight}
        monoFontWeight={monoFontWeight}
        notoScFontWeight={notoScFontWeight}
        notoTcFontWeight={notoTcFontWeight}
        activeTypeface={activeTypeface}
        onTypefaceChange={setActiveTypeface}
      />

      {/* ── Section 10: Impact Hero — "Built by industry, made for impact" ── */}
      <BPImpactHero />

      {/* ── Section 9: Mission Statement — editorial quote block ── */}
      <BPMissionStatement />

      {/* ── Section 10: Colour Guide — primary swatch grid ── */}
      <BPColourGuide />

      {/* ── Section 11: Secondary Colour Palette — 5 rows × 4 tint swatches ── */}
      <BPSecondaryColourPalette />

      {/* ── Section 12: Rotating Cube — communication pillars ── */}
      <BPRotatingCube />

      {/* ── Section 13: Brand Application Image ── */}
      <img
        src="/images/brand-playbook/brand-application-full.png"
        alt="SIT brand application in context"
        style={{
          display:        "block",
          width:          "100%",
          height:         isMobile ? "280px" : "868px",
          objectFit:      "cover",
          objectPosition: "center",
        }}
      />

      {/* ── Section 14: Industry Statement — editorial right-aligned quote ── */}
      <BPIndustryStatement />

      {/* ── Section 15: Billboard image — 1512×868px ── */}
      <img
        src="/images/brand-playbook/billboard.jpg"
        alt="SIT brand billboard — We create impact, together."
        style={{
          display:        "block",
          width:          "100%",
          height:         isMobile ? "280px" : "868px",
          objectFit:      "cover",
          objectPosition: "center",
        }}
      />

      {/* ── Section 16: Focus Mark — tilted red band with headline ── */}
      <BPFocusMark />

      {/* ── Section 17: Focus Mark Info — Visual System 2-col description ── */}
      <BPFocusMarkInfo />

      {/* ── Section 18: Instagram Showcase — two IG post mockups ── */}
      <BPInstagramShowcase />

      {/* ── Section 19: Phone Mockup — hand holding phone with IG story ── */}
      <BPPhoneMockup />

      {/* ── Section 20: Closing / Footer — "The University for Industry" ── */}
      <BPClosing />
    </main>
  );
}
