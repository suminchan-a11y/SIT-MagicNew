import { useEffect, type RefObject } from "react";

/**
 * Attaches a scroll listener (to window + an optional extra target) only while
 * the observed element is in the viewport. Prevents off-screen components from
 * burning CPU on every scroll tick — mirrors the IntersectionObserver pattern
 * already used in FOCDimensionGrid.
 *
 * @param ref       - Ref to the element that gates visibility
 * @param handler   - The scroll callback
 * @param extraEl   - Optional second scroll target (e.g. #zoomedContent)
 */
export function useScrollWhenVisible(
  ref: RefObject<Element | null>,
  handler: () => void,
  extraEl?: HTMLElement | null,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let active = false;

    const attach = () => {
      if (active) return;
      active = true;
      window.addEventListener("scroll", handler, { passive: true });
      extraEl?.addEventListener("scroll", handler, { passive: true });
      handler(); // sync state immediately on enter
    };

    const detach = () => {
      if (!active) return;
      active = false;
      window.removeEventListener("scroll", handler);
      extraEl?.removeEventListener("scroll", handler);
    };

    const observer = new IntersectionObserver(
      ([entry]) => { entry.isIntersecting ? attach() : detach(); },
      { threshold: 0 },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      detach();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handler, extraEl]);
}
