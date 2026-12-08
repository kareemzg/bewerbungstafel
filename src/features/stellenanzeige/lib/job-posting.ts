import { bewerbungInputSchema, LIMITS, type Bewerbung, type BewerbungInput, type Typ, type Zeitraum } from "@/shared/data/schema";

/** What a job ad can pre-fill. Status, notes and gaps never come from outside; stack is only offered (`stack.ts`). */
export const VORLAGE_FELDER = ["firma", "rolle", "ort", "modus", "typ", "gehalt", "frist", "link"] as const;
export type VorlageFeld = (typeof VORLAGE_FELDER)[number];
export type Vorlage = Partial<Pick<Bewerbung, VorlageFeld>>;

type Json = Record<string, unknown>;
export const isRecord = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** Plain text from a JSON-LD string: no tags, entities decoded, whitespace collapsed; undefined if empty. */
export function cleanText(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
      if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? whole;
      const n = code[1]?.toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : whole;
    })
    .replace(/\s+/g, " ")
    .trim();
  return text ? text.slice(0, max).trim() : undefined;
}

function firma(org: unknown): string | undefined {
  return cleanText(isRecord(org) ? org.name : org, LIMITS.firma);
}

function ort(jobLocation: unknown): string | undefined {
  const places = list(jobLocation).map((place) => {
    const address = isRecord(place) ? place.address : undefined;
    return cleanText(isRecord(address) ? address.addressLocality : address, LIMITS.ort);
  });
  const unique = [...new Set(places.filter((p): p is string => p !== undefined))];
  return cleanText(unique.join(", "), LIMITS.ort);
}

/** Only fully remote is stated reliably (`TELECOMMUTE`); hybrid and on-site are left to the user. */
function modus(jobLocationType: unknown): BewerbungInput["modus"] {
  return list(jobLocationType).some((t) => typeof t === "string" && t.toUpperCase() === "TELECOMMUTE") ? "remote" : undefined;
}

const TYP_VON: Record<string, Typ> = {
  FULL_TIME: "festanstellung",
  PART_TIME: "festanstellung",
  TEMPORARY: "festanstellung",
  CONTRACTOR: "freelance",
  FREELANCE: "freelance",
};

/** `FULL_TIME`, `Full-Time`, `full time` alike; mixed answers are left open. */
function typ(employmentType: unknown): Typ | undefined {
  const typen = new Set(
    list(employmentType)
      .filter((t): t is string => typeof t === "string")
      .map((t) => TYP_VON[t.trim().toUpperCase().replace(/[\s-]+/g, "_")])
      .filter((t): t is Typ => t !== undefined),
  );
  return typen.size === 1 ? [...typen][0] : undefined;
}

const ZEITRAUM_VON: Record<string, Zeitraum> = { YEAR: "jahr", MONTH: "monat", HOUR: "stunde" };

function betrag(value: unknown): number | undefined {
  const n = typeof value === "string" ? Number(value.replace(/[^\d.]/g, "")) : value;
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? n : undefined;
}

/** Only EUR and CHF, per year, month or hour; anything else is dropped rather than guessed. */
function gehalt(baseSalary: unknown): Bewerbung["gehalt"] {
  if (!isRecord(baseSalary)) return undefined;
  const waehrung = typeof baseSalary.currency === "string" ? baseSalary.currency.toUpperCase() : "";
  if (waehrung !== "EUR" && waehrung !== "CHF") return undefined;
  const value = baseSalary.value;
  const amount = isRecord(value) ? value : { value };
  const unit = typeof amount.unitText === "string" ? ZEITRAUM_VON[amount.unitText.toUpperCase()] : undefined;
  if (!unit) return undefined;
  const min = betrag(amount.minValue) ?? betrag(amount.value);
  const max = betrag(amount.maxValue);
  if (min === undefined && max === undefined) return undefined;
  return { min, max: max !== min ? max : undefined, waehrung, zeitraum: unit };
}

function frist(validThrough: unknown): string | undefined {
  return typeof validThrough === "string" ? /^\d{4}-\d{2}-\d{2}/.exec(validThrough)?.[0] : undefined;
}

/** The ad's own address: the page it was taken from, else the posting's `url`; http(s) only. */
function link(pageUrl: unknown, postingUrl: unknown): string | undefined {
  return [pageUrl, postingUrl].find((u): u is string => typeof u === "string" && /^https?:\/\//i.test(u));
}

/**
 * Maps a schema.org `JobPosting` (as found in an ad's JSON-LD) to form defaults. Every field is
 * checked against the entity schema and dropped if it would not pass, so the form never opens
 * with an error the user didn't cause.
 */
export function vorlageAusJobPosting(posting: unknown, pageUrl?: unknown): Vorlage {
  const p = isRecord(posting) ? posting : {};
  const candidate: Vorlage = {
    firma: firma(p.hiringOrganization),
    rolle: cleanText(p.title, LIMITS.rolle),
    ort: ort(p.jobLocation),
    modus: modus(p.jobLocationType),
    typ: typ(p.employmentType),
    gehalt: gehalt(p.baseSalary),
    frist: frist(p.validThrough),
    link: link(pageUrl, p.url),
  };
  const shape = bewerbungInputSchema.shape;
  return Object.fromEntries(
    VORLAGE_FELDER.filter((k) => candidate[k] !== undefined && shape[k].safeParse(candidate[k]).success).map((k) => [
      k,
      candidate[k],
    ]),
  );
}
