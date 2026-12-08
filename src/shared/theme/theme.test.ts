import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { THEME_COLOR, THEME_COLOR_SCRIPT, THEME_STORAGE_KEY, applyThemeColor } from "./theme";

const contents = () =>
  [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.getAttribute("content"));

// The two metas Next renders from `viewport.themeColor`.
beforeEach(() => {
  document.head.innerHTML = `
    <meta name="theme-color" content="${THEME_COLOR.light}" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="${THEME_COLOR.dark}" media="(prefers-color-scheme: dark)">`;
});

afterEach(() => {
  document.head.innerHTML = "";
  localStorage.clear();
});

describe("applyThemeColor", () => {
  it("points both metas at the scheme's colour", () => {
    applyThemeColor("dark");
    expect(contents()).toEqual([THEME_COLOR.dark, THEME_COLOR.dark]);
  });
});

describe("THEME_COLOR_SCRIPT", () => {
  const run = () => new Function(THEME_COLOR_SCRIPT)();

  it("applies a saved manual scheme", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    run();
    expect(contents()).toEqual([THEME_COLOR.light, THEME_COLOR.light]);
  });

  it.each([["system"], [null]])("leaves the OS-based metas alone for %s", (saved) => {
    if (saved) localStorage.setItem(THEME_STORAGE_KEY, saved);
    run();
    expect(contents()).toEqual([THEME_COLOR.light, THEME_COLOR.dark]);
  });
});
