import { useState, useEffect } from "react";

/**
 * Returns true when viewport width < breakpoint (default 768px).
 * Uses matchMedia for reliable detection in Chrome DevTools mobile simulation.
 */
export function useIsMobile(breakpoint = 768): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const query = `(max-width: ${breakpoint - 1}px)`;
    const mql = window.matchMedia(query);

    const update = () => setIsMobile(mql.matches);
    update();

    mql.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      mql.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, [breakpoint]);

  return isMobile;
}
