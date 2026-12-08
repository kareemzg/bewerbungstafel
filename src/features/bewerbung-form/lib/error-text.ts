import { messages } from "@/shared/i18n";

const m = messages.form.errors;

/** Schema messages that are codes (see `schema.ts`). */
const BY_CODE: Record<string, string> = {
  firma_pflicht: m.firma_pflicht,
  gehalt_min_max: m.gehalt_min_max,
};

/** Any other problem with these fields is a format problem. */
const BY_FIELD: Record<string, string> = {
  link: m.link,
  "gehalt.min": m.betrag,
  "gehalt.max": m.betrag,
  datum: m.datum,
  frist: m.datum,
};

/** Turns a schema issue into a sentence for the user. */
export function errorText(field: string, message: string | undefined): string {
  return BY_CODE[message ?? ""] ?? BY_FIELD[field] ?? m.generic;
}
