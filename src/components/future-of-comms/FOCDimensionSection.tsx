// FOCDimensionSection — shared activeTab state between FOCDimension + FOCDimensionGrid
import { useState } from "react";
import FOCDimension, { type ActiveTab } from "./FOCDimension";
import FOCDimensionGrid from "./FOCDimensionGrid";

export default function FOCDimensionSection() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("LEARNERS");
  return (
    <>
      <FOCDimension activeTab={activeTab} onTabChange={setActiveTab} />
      <FOCDimensionGrid activeTab={activeTab} />
    </>
  );
}
