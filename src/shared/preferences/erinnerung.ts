/** How often the board reminds the user to save a backup file. Stored in `bt-prefs`. */
export const ERINNERUNGEN = ["woche", "zweiWochen", "monat", "aus"] as const;
export type Erinnerung = (typeof ERINNERUNGEN)[number];

export const ERINNERUNG_TAGE = { woche: 7, zweiWochen: 14, monat: 30, aus: null } satisfies Record<
  Erinnerung,
  number | null
>;

export const isErinnerung = (v: string): v is Erinnerung => (ERINNERUNGEN as readonly string[]).includes(v);
