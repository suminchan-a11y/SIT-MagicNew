// U4IHeroVideo — Full-width video section below the hero
//
// Desktop: 1512px (full-width) × 868px. Video cropped to top half only
//          (object-position: top so the bottom of the clip is hidden).
// Mobile:  Full-width, height scales proportionally (868/1512 ≈ 57.4vw).

export default function U4IHeroVideo() {
  return (
    <div
      style={{
        width: "100%",
        // 868/1512 = 57.4% — keeps the same crop at every viewport width
        height: "clamp(240px, 57.4vw, 868px)",
        overflow: "hidden",
        display: "block",
        lineHeight: 0,
      }}
    >
      <video
        autoPlay
        muted
        loop
        playsInline
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          // Anchor to top — crops from top downward, never shows the bottom
          objectPosition: "center",
          display: "block",
        }}
      >
        <source src="/images/university-for-industry/sit-campus-2.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
