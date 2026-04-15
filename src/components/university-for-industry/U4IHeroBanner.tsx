// U4IHeroBanner — Full-width image section below the hero
// Desktop: 1512px wide × 868px tall, cropped to fill.
// Mobile:  Full-width, height scales proportionally (868/1512 ≈ 57.4vw).

export default function U4IHeroBanner() {
  return (
    <div
      style={{
        width: "100%",
        height: "clamp(240px, 57.4vw, 868px)",
        overflow: "hidden",
        display: "block",
        lineHeight: 0,
      }}
    >
      <img
        src="/images/university-for-industry/hero-banner.png"
        alt=""
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 20%",
          display: "block",
        }}
      />
    </div>
  );
}
