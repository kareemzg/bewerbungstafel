"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { applyThemeColor } from "./theme";

/**
 * Keeps the browser bar colour in step with the scheme on screen. The metas from `viewport.themeColor`
 * only follow the OS setting, so a manual Hell or Dunkel would otherwise leave the bar in the OS colour.
 */
export function ThemeColorSync() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    if (resolvedTheme === "light" || resolvedTheme === "dark") applyThemeColor(resolvedTheme);
  }, [resolvedTheme]);
  return null;
}
