// FOCPhoto — full-width image section
// 1512×868px, sits between FOCPillars and FOCDimensionSection.

export default function FOCPhoto() {
  return (
    <section
      style={{
        width: "100%",
        height: 868,
        overflow: "hidden",
        lineHeight: 0,
      }}
    >
      <img
        src="/images/future-of-comms/foc-photo.png"
        alt="SIT students engaged in collaborative industry communication"
        loading="lazy"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center",
          display: "block",
          transform: "scale(1.15)",
        }}
      />
    </section>
  );
}
