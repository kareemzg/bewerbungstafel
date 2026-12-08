"use client";

import { useEffect, useEffectEvent } from "react";
import { usePrefs } from "@/shared/preferences/store";
import { isNewShortcut, overlayOpen } from "@/features/board/lib/shortcut";

/** When switched on in the settings, a bare `N` on the board runs `onNew`. */
export function useNewShortcut(onNew: () => void): void {
  const enabled = usePrefs((s) => s.newShortcut);
  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (!isNewShortcut(e) || overlayOpen()) return;
    e.preventDefault();
    onNew();
  });

  useEffect(() => {
    if (!enabled) return;
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [enabled]);
}
