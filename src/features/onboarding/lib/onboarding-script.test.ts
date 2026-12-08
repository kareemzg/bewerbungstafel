import { afterEach, describe, expect, it, vi } from "vitest";
import { ONBOARDING_SCRIPT, onboardingScript } from "./onboarding-script";

/** Runs the script against a stand-in `location` (jsdom's can't be navigated) and the real localStorage. */
function run(pathname = "/", hash = "", storage: Storage = localStorage, script = ONBOARDING_SCRIPT) {
  const replace = vi.fn();
  new Function("location", "localStorage", script)({ pathname, hash, replace }, storage);
  return replace;
}

const prefs = (state: object) => localStorage.setItem("bt-prefs", JSON.stringify({ state, version: 0 }));

afterEach(() => localStorage.clear());

describe("ONBOARDING_SCRIPT", () => {
  it.each(["/", "/index.html"])("sends a first visit to %s on to onboarding", (path) => {
    expect(run(path)).toHaveBeenCalledWith("/willkommen");
  });

  it("leaves the probe key behind on no visit", () => {
    run();
    expect(localStorage.getItem("bt-probe")).toBeNull();
  });

  it.each([
    ["onboarding was shown", () => prefs({ onboardingGesehen: true })],
    ["a board view was saved", () => localStorage.setItem("bt-ui", "{}")],
    ["a colour scheme was saved", () => localStorage.setItem("bt-theme", "dark")],
    ["preferences predate onboarding", () => prefs({ newShortcut: false })],
  ])("stays on the board when %s", (_, arrange) => {
    arrange();
    expect(run()).not.toHaveBeenCalled();
  });

  it("goes when onboarding is known but unseen", () => {
    prefs({ onboardingGesehen: false });
    expect(run()).toHaveBeenCalledOnce();
  });

  it("keeps a hash, such as a job ad handed over by the bookmarklet", () => {
    expect(run("/", "#uebernehmen/%7B%7D")).not.toHaveBeenCalled();
  });

  it("does nothing on other pages", () => {
    expect(run("/willkommen")).not.toHaveBeenCalled();
  });

  describe("under a base path, as on GitHub Pages", () => {
    const script = onboardingScript("/bewerbungstafel");
    const runBelow = (pathname: string) => run(pathname, "", localStorage, script);

    it.each(["/bewerbungstafel", "/bewerbungstafel/", "/bewerbungstafel/index.html"])(
      "sends a first visit to %s on to onboarding below the base path",
      (path) => {
        expect(runBelow(path)).toHaveBeenCalledWith("/bewerbungstafel/willkommen");
      },
    );

    it.each(["/", "/bewerbungstafel/willkommen", "/bewerbungstafel/hilfe"])("does nothing on %s", (path) => {
      expect(runBelow(path)).not.toHaveBeenCalled();
    });
  });

  it("stays when storage can't be written, so it never loops", () => {
    const blocked = {
      getItem: () => null,
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => undefined,
    } as unknown as Storage;
    expect(run("/", "", blocked)).not.toHaveBeenCalled();
  });

  it("survives damaged preferences", () => {
    localStorage.setItem("bt-prefs", "{kaputt");
    expect(run()).not.toHaveBeenCalled();
  });
});
