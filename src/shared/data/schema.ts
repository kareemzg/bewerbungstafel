import { z } from "zod";

/** Pipeline order. Stored as stable keys; labels come from i18n. */
export const STATUSES = [
  "noch_nicht_beworben",
  "unterlagen_fertig",
  "abgeschickt",
  "warte_auf_antwort",
  "gespraech_vereinbart",
  "zweites_gespraech",
  "angebot",
  "absage",
  "zurueckgezogen",
] as const;
export const statusSchema = z.enum(STATUSES);
export type Status = z.infer<typeof statusSchema>;

export const MODI = ["remote", "hybrid", "vor_ort"] as const;
export const modusSchema = z.enum(MODI);
export type Modus = z.infer<typeof modusSchema>;

export const TYPEN = ["festanstellung", "freelance"] as const;
export const typSchema = z.enum(TYPEN);
export type Typ = z.infer<typeof typSchema>;

export const WAEHRUNGEN = ["EUR", "CHF"] as const;
export type Waehrung = (typeof WAEHRUNGEN)[number];
export const ZEITRAEUME = ["jahr", "monat", "stunde"] as const;
export type Zeitraum = (typeof ZEITRAEUME)[number];

/** Maximum lengths, shared with the form (maxLength) and the tag input. */
export const LIMITS = {
  firma: 120,
  rolle: 160,
  ort: 120,
  ansprechperson: 160,
  notiz: 10_000,
  tag: 60,
  tags: 50,
} as const;

const trimmed = z.string().trim();
const tagList = z
  .array(trimmed.min(1).max(LIMITS.tag))
  .max(LIMITS.tags)
  .transform((tags) => Array.from(new Map(tags.map((t) => [t.toLowerCase(), t])).values()));

export const gehaltSchema = z
  .object({
    min: z.number().nonnegative().optional(),
    max: z.number().nonnegative().optional(),
    waehrung: z.enum(WAEHRUNGEN).default("EUR"),
    zeitraum: z.enum(ZEITRAEUME).default("jahr"),
  })
  .refine((g) => g.min === undefined || g.max === undefined || g.min <= g.max, {
    message: "gehalt_min_max",
    path: ["max"],
  });
export type Gehalt = z.infer<typeof gehaltSchema>;

export const verlaufEintragSchema = z.object({
  status: statusSchema,
  /** ISO 8601 date-time */
  am: z.iso.datetime({ offset: true }),
});
export type VerlaufEintrag = z.infer<typeof verlaufEintragSchema>;

/** Only http(s) links are allowed, so a stored link can never become a javascript: URL. */
const linkSchema = z.url({ protocol: /^https?$/ });

/** Editable fields. Only `firma` is required. */
export const bewerbungInputSchema = z.object({
  firma: trimmed.min(1, "firma_pflicht").max(LIMITS.firma),
  rolle: trimmed.max(LIMITS.rolle).default(""),
  ort: trimmed.max(LIMITS.ort).default(""),
  modus: modusSchema.optional(),
  typ: typSchema.default("festanstellung"),
  status: statusSchema.default("noch_nicht_beworben"),
  gehalt: gehaltSchema.optional(),
  /** Bewerbungsdatum, YYYY-MM-DD */
  datum: z.iso.date().optional(),
  link: linkSchema.optional(),
  stack: tagList.default([]),
  luecken: tagList.default([]),
  notiz: z.string().max(LIMITS.notiz).default(""),
  ansprechperson: trimmed.max(LIMITS.ansprechperson).default(""),
  /** Bewerbungsfrist, YYYY-MM-DD */
  frist: z.iso.date().optional(),
});
export type BewerbungInput = z.input<typeof bewerbungInputSchema>;

export const bewerbungSchema = bewerbungInputSchema.extend({
  id: z.string().min(1),
  verlauf: z.array(verlaufEintragSchema).default([]),
  erstelltAm: z.iso.datetime({ offset: true }),
  geaendertAm: z.iso.datetime({ offset: true }),
});
export type Bewerbung = z.infer<typeof bewerbungSchema>;

export const EXPORT_VERSION = 1;
export const exportDateiSchema = z.object({
  app: z.literal("bewerbungstafel"),
  version: z.literal(EXPORT_VERSION),
  exportiertAm: z.iso.datetime({ offset: true }),
  bewerbungen: z.array(bewerbungSchema),
});
export type ExportDatei = z.infer<typeof exportDateiSchema>;
