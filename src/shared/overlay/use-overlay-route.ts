"use client";

import { useMemo, useSyncExternalStore } from "react";
import { parseOverlayHash, type OverlayRoute } from "./route";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** The overlay route in the URL hash; null when none is open (and while prerendering). */
export function useOverlayRoute(): OverlayRoute | null {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => "",
  );
  return useMemo(() => parseOverlayHash(hash), [hash]);
}
