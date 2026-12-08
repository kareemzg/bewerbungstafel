import { ERINNERUNG_TAGE, type Erinnerung } from "@/shared/preferences/erinnerung";

const TAG_MS = 86_400_000;

/** How long "Später" keeps the reminder away. */
export const PAUSE_TAGE = 3;

type Eintrag = { erstelltAm: string; geaendertAm: string };

export type SicherungStand = {
  /** The user's own entries (demo entries don't need a backup). */
  eintraege: readonly Eintrag[];
  erinnerung: Erinnerung;
  letzteSicherung: string | null;
  pausiertBis: string | null;
  now: Date;
};

/** Days since the last backup, or null if there never was one. */
export type SicherungFaellig = { tageSeit: number | null };

/**
 * Whether the board should remind the user to save a backup: there are own entries, something
 * changed since the last backup, the interval has passed (counted from the first entry if there
 * was no backup yet), and the reminder isn't paused.
 */
export function sicherungFaellig({ eintraege, erinnerung, letzteSicherung, pausiertBis, now }: SicherungStand) {
  const intervall = ERINNERUNG_TAGE[erinnerung];
  if (intervall === null || eintraege.length === 0) return null;
  if (pausiertBis && now.getTime() < Date.parse(pausiertBis)) return null;

  const letzte = letzteSicherung ? Date.parse(letzteSicherung) : null;
  const letzteAenderung = Math.max(...eintraege.map((e) => Date.parse(e.geaendertAm)));
  if (letzte !== null && letzteAenderung <= letzte) return null;

  const seit = letzte ?? Math.min(...eintraege.map((e) => Date.parse(e.erstelltAm)));
  const tage = Math.floor((now.getTime() - seit) / TAG_MS);
  if (tage < intervall) return null;
  return { tageSeit: letzte === null ? null : tage } satisfies SicherungFaellig;
}

/** When "Später" ends. */
export const pauseEnde = (now: Date) => new Date(now.getTime() + PAUSE_TAGE * TAG_MS);
