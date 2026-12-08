import { create } from "zustand";
import { persist } from "zustand/middleware";
import { safeStorage } from "@/shared/lib/safe-storage";
import type { Erinnerung } from "./erinnerung";

type PrefsState = {
  /** Opt-in: a bare `N` opens a new entry (single-key shortcuts must be switchable, WCAG 2.1.4). */
  newShortcut: boolean;
  setNewShortcut: (on: boolean) => void;
  /** Set as soon as onboarding is shown, so a first visit never loops back to it (read by `ONBOARDING_SCRIPT`). */
  onboardingGesehen: boolean;
  markOnboardingGesehen: () => void;
  /** Backup reminder interval on the board. */
  erinnerung: Erinnerung;
  setErinnerung: (erinnerung: Erinnerung) => void;
  /** ISO time of the last backup file, or null if there was none. */
  letzteSicherung: string | null;
  /** "Später": no reminder before this ISO time. */
  erinnerungPausiertBis: string | null;
  sicherungErstellt: (at: Date) => void;
  erinnerungPausieren: (bis: Date) => void;
};

/** App preferences that are not about one screen. The colour scheme lives in next-themes. */
export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      newShortcut: false,
      setNewShortcut: (newShortcut) => set({ newShortcut }),
      onboardingGesehen: false,
      markOnboardingGesehen: () => set({ onboardingGesehen: true }),
      erinnerung: "zweiWochen",
      setErinnerung: (erinnerung) => set({ erinnerung }),
      letzteSicherung: null,
      erinnerungPausiertBis: null,
      sicherungErstellt: (at) => set({ letzteSicherung: at.toISOString(), erinnerungPausiertBis: null }),
      erinnerungPausieren: (bis) => set({ erinnerungPausiertBis: bis.toISOString() }),
    }),
    {
      name: "bt-prefs",
      storage: safeStorage(),
      partialize: (s) => ({
        newShortcut: s.newShortcut,
        onboardingGesehen: s.onboardingGesehen,
        erinnerung: s.erinnerung,
        letzteSicherung: s.letzteSicherung,
        erinnerungPausiertBis: s.erinnerungPausiertBis,
      }),
    },
  ),
);

/** The persisted defaults, for resetting the store between tests. */
export const PREFS_DEFAULTS = {
  newShortcut: false,
  onboardingGesehen: false,
  erinnerung: "zweiWochen",
  letzteSicherung: null,
  erinnerungPausiertBis: null,
} satisfies Partial<PrefsState>;
