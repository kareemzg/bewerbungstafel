import { z } from "zod";
import { vorlageAusJobPosting, VORLAGE_FELDER, type Vorlage, type VorlageFeld } from "./job-posting";
import { stackAusAnzeige } from "./stack";

/**
 * What the bookmarklet hands over in `#uebernehmen/<daten>`: the raw posting, not mapped values,
 * so a dragged bookmarklet (which never updates) still profits from fixes to the mapping.
 * Version 2 adds `text`, the ad's free texts for stack suggestions; version 1 is still read.
 */
export const PAYLOAD_VERSION = 2;
export type Payload = { v: typeof PAYLOAD_VERSION; url: string; posting: unknown; text: string };

/** Far above a real posting plus its cut texts (about 15 KB); anything bigger is not ours. */
export const MAX_PAYLOAD_LENGTH = 64_000;

const payloadSchema = z.object({
  v: z.union([z.literal(1), z.literal(PAYLOAD_VERSION)]),
  url: z.string().max(4_000),
  posting: z.unknown(),
  text: z.unknown().optional(),
});

type Gelesen = {
  vorlage: Vorlage;
  /** Technologies named in the ad, offered as stack tags. */
  stack: string[];
  /** Sent by a bookmarklet from before stack suggestions: dragging it again brings them. */
  veraltet: boolean;
};

export type Uebernahme = Gelesen &
  (
    | { status: "gefunden"; felder: Exclude<VorlageFeld, "link">[] }
    | { status: "keineDaten" }
    | { status: "unlesbar" }
  );

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/**
 * Reads the hand-over. Anyone can link to `#uebernehmen/…`, so this is untrusted input: it only
 * pre-fills a form the user still has to save, and every field passes the entity schema.
 */
export function readUebernahme(daten: string): Uebernahme {
  const parsed = daten.length <= MAX_PAYLOAD_LENGTH ? payloadSchema.safeParse(parseJson(daten)) : null;
  if (!parsed?.success) return { status: "unlesbar", vorlage: {}, stack: [], veraltet: false };
  const { v, url, posting, text } = parsed.data;
  const gelesen: Gelesen = {
    vorlage: vorlageAusJobPosting(posting, url),
    stack: stackAusAnzeige(posting, text),
    veraltet: v < PAYLOAD_VERSION,
  };
  const felder = VORLAGE_FELDER.filter(
    (k): k is Exclude<VorlageFeld, "link"> => k !== "link" && k in gelesen.vorlage,
  );
  return felder.length > 0 ? { status: "gefunden", felder, ...gelesen } : { status: "keineDaten", ...gelesen };
}
