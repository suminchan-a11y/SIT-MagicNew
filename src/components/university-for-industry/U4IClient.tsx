import U4IManifestoHero from "./U4IManifestoHero";
import U4IHeroBanner from "./U4IHeroBanner";
import U4IManifestoReveal from "./U4IManifestoReveal";
import U4IArchAndTonality from "./U4IArchAndTonality";
import U4IClosing from "./U4IClosing";

export default function U4IClient() {
  return (
    <main style={{ fontFamily: "'IBM Plex Sans', sans-serif", backgroundColor: "#ffffff", minHeight: "100vh" }}>
      <U4IManifestoHero />
      <U4IHeroBanner />
      <U4IManifestoReveal />
      <U4IArchAndTonality />
      <U4IClosing />
    </main>
  );
}
