import { messages } from "@/shared/i18n";

export const HILFE_PATH = "/hilfe";

/** A help page; its key in `messages.hilfe.seiten` is also its address. */
export type Seite = keyof typeof messages.hilfe.seiten;

/** All help pages in menu order (the order of `messages.hilfe.seiten`). */
export const SEITEN = Object.keys(messages.hilfe.seiten) as Seite[];

export const isSeite = (value: string): value is Seite => Object.hasOwn(messages.hilfe.seiten, value);

export const seitePfad = (seite: Seite) => `${HILFE_PATH}/${seite}`;

/** The page after this one in the menu, or null on the last. */
export const naechsteSeite = (seite: Seite): Seite | null => SEITEN[SEITEN.indexOf(seite) + 1] ?? null;
