import { useEffect, type RefObject } from "react";

/**
 * Publishes an element's height as the `--header-h` CSS variable, so the sticky detail
 * panel and scroll targets can sit right below the sticky header.
 */
export function useHeaderHeight(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const height = entry?.borderBoxSize[0]?.blockSize ?? el.offsetHeight;
      document.documentElement.style.setProperty("--header-h", `${height}px`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
}
