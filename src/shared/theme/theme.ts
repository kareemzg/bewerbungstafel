/** Colour schemes the user can pick; "system" follows the OS setting. Values are what next-themes stores. */
export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];
/** What "system" turns into. */
export type ResolvedTheme = Exclude<Theme, "system">;

/** localStorage key next-themes saves the choice under. */
export const THEME_STORAGE_KEY = "bt-theme";

/** Browser bar colour (`<meta name="theme-color">`); same as `--background` in globals.css. */
export const THEME_COLOR = { light: "#f7f7f4", dark: "#0f1312" } satisfies Record<ResolvedTheme, string>;

export const isTheme = (value: string | undefined): value is Theme => THEMES.some((t) => t === value);

const THEME_COLOR_SELECTOR = 'meta[name="theme-color"]';

/** Points every theme-color meta at the scheme's colour, overriding their `prefers-color-scheme` media. */
export function applyThemeColor(scheme: ResolvedTheme) {
  document.querySelectorAll(THEME_COLOR_SELECTOR).forEach((m) => m.setAttribute("content", THEME_COLOR[scheme]));
}

/**
 * Same as `applyThemeColor`, as an inline script that runs before first paint with the saved choice.
 * "system" (or nothing saved) leaves the media-based metas alone.
 */
export const THEME_COLOR_SCRIPT = `try{var c=${JSON.stringify(THEME_COLOR)}[localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})];if(c)document.querySelectorAll(${JSON.stringify(THEME_COLOR_SELECTOR)}).forEach(function(m){m.setAttribute("content",c)})}catch(e){}`;
