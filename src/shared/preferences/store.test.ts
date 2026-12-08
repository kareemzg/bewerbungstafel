import { afterEach, describe, expect, it } from "vitest";
import { PREFS_DEFAULTS, usePrefs } from "./store";

const saved = () => JSON.parse(localStorage.getItem("bt-prefs")!).state;

afterEach(() => {
  usePrefs.setState(PREFS_DEFAULTS);
  localStorage.clear();
});

describe("usePrefs", () => {
  it("starts with the shortcut off, onboarding unseen and a two-week reminder", () => {
    expect(usePrefs.getState()).toMatchObject(PREFS_DEFAULTS);
  });

  it("saves the shortcut choice", () => {
    usePrefs.getState().setNewShortcut(true);
    expect(saved()).toMatchObject({ newShortcut: true });
  });

  it("remembers that onboarding was shown", () => {
    usePrefs.getState().markOnboardingGesehen();
    expect(saved()).toMatchObject({ onboardingGesehen: true });
  });

  it("records a backup and lifts a paused reminder", () => {
    usePrefs.getState().erinnerungPausieren(new Date("2026-12-10T08:00:00Z"));
    expect(saved()).toMatchObject({ erinnerungPausiertBis: "2026-12-10T08:00:00.000Z" });
    usePrefs.getState().sicherungErstellt(new Date("2026-12-03T12:00:00Z"));
    expect(saved()).toMatchObject({ letzteSicherung: "2026-12-03T12:00:00.000Z", erinnerungPausiertBis: null });
  });
});
