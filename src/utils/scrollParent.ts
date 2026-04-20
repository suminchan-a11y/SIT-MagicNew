export function getScrollParent(el: HTMLElement | null): HTMLElement | Window {
  if (!el || el === document.documentElement) return window;
  const { overflowY } = window.getComputedStyle(el);
  if (overflowY === 'auto' || overflowY === 'scroll') return el;
  return getScrollParent(el.parentElement);
}
