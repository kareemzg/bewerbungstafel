import { z } from "zod";
import {
  bewerbungInputSchema,
  type Bewerbung,
  type BewerbungInput,
  type Modus,
  type Status,
  type Typ,
  type Waehrung,
  type Zeitraum,
} from "@/shared/data/schema";
import { formatAmount, parseAmount } from "./amount";

/** What the inputs hold: plain strings, so typing never fails; `toInput` converts on submit. */
export type FormValues = {
  firma: string;
  rolle: string;
  ort: string;
  modus: Modus | "";
  typ: Typ;
  status: Status;
  link: string;
  datum: string;
  frist: string;
  ansprechperson: string;
  gehalt: { min: string; max: string; waehrung: Waehrung; zeitraum: Zeitraum };
  stack: string[];
  luecken: string[];
  notiz: string;
};

export function toFormValues(entry?: Partial<Bewerbung>): FormValues {
  const waehrung = entry?.gehalt?.waehrung ?? "EUR";
  return {
    firma: entry?.firma ?? "",
    rolle: entry?.rolle ?? "",
    ort: entry?.ort ?? "",
    modus: entry?.modus ?? "",
    typ: entry?.typ ?? "festanstellung",
    status: entry?.status ?? "noch_nicht_beworben",
    link: entry?.link ?? "",
    datum: entry?.datum ?? "",
    frist: entry?.frist ?? "",
    ansprechperson: entry?.ansprechperson ?? "",
    gehalt: {
      min: formatAmount(entry?.gehalt?.min, waehrung),
      max: formatAmount(entry?.gehalt?.max, waehrung),
      waehrung,
      zeitraum: entry?.gehalt?.zeitraum ?? "jahr",
    },
    stack: [...(entry?.stack ?? [])],
    luecken: [...(entry?.luecken ?? [])],
    notiz: entry?.notiz ?? "",
  };
}

/** Form values for just the fields given (e.g. what a job ad filled), in the inputs' format. */
export function toFormPrefill(fields: Partial<Bewerbung>): Partial<FormValues> {
  const values = toFormValues(fields);
  const keys = Object.keys(fields).filter((k): k is keyof FormValues => k in values);
  return Object.fromEntries(keys.map((k) => [k, values[k]]));
}

const optional = (value: string): string | undefined => value.trim() || undefined;

/** A link typed without a scheme gets `https://`. The schema still allows only http(s). */
export function normalizeLink(value: string): string | undefined {
  const link = optional(value);
  if (!link) return undefined;
  return link.includes("://") ? link : `https://${link}`;
}

function toGehalt({ min, max, waehrung, zeitraum }: FormValues["gehalt"]): BewerbungInput["gehalt"] {
  const range = { min: parseAmount(min), max: parseAmount(max) };
  if (range.min === undefined && range.max === undefined) return undefined;
  return { ...range, waehrung, zeitraum };
}

/** Never throws: blank fields become `undefined`, unreadable amounts `NaN` for the schema to reject. */
export function toInput(values: FormValues): BewerbungInput {
  return {
    firma: values.firma,
    rolle: values.rolle,
    ort: values.ort,
    modus: values.modus || undefined,
    typ: values.typ,
    status: values.status,
    link: normalizeLink(values.link),
    datum: optional(values.datum),
    frist: optional(values.frist),
    ansprechperson: values.ansprechperson,
    gehalt: toGehalt(values.gehalt),
    stack: values.stack,
    luecken: values.luecken,
    notiz: values.notiz,
  };
}

/**
 * The form's only validation: the entity schema, run on the converted values, so error paths
 * (`firma`, `link`, `gehalt.max`) match the field names.
 */
export const formSchema = z.custom<FormValues>().transform(toInput).pipe(bewerbungInputSchema);
export type FormOutput = z.output<typeof formSchema>;
