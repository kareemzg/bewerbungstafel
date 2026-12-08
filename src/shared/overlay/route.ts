/**
 * Which overlay is open, as encoded in the URL hash: `#neu`, `#einstellungen`, `#bearbeiten/<id>`,
 * `#vorbereitung/<id>`, `#uebernehmen/<daten>`. One union for the whole app, so navigation can tell
 * any overlay hash from the board.
 */
export type OverlayRoute =
  | { kind: "neu" }
  | { kind: "einstellungen" }
  | { kind: "bearbeiten"; id: string }
  | { kind: "vorbereitung"; id: string }
  /** A new entry pre-filled from a job ad; `daten` is opaque here, its feature reads it. */
  | { kind: "uebernehmen"; daten: string };
export type OverlayKind = OverlayRoute["kind"];
type EntryKind = Extract<OverlayRoute, { id: string }>["kind"];
type DataKind = Extract<OverlayRoute, { daten: string }>["kind"];
type PlainKind = Exclude<OverlayKind, EntryKind | DataKind>;

/** Overlays without a parameter: the hash is the whole route. */
const PLAIN_HASH = { neu: "#neu", einstellungen: "#einstellungen" } satisfies Record<PlainKind, string>;
/** Overlays about one entry: prefix + encoded id. */
const ENTRY_PREFIX = { bearbeiten: "#bearbeiten/", vorbereitung: "#vorbereitung/" } satisfies Record<EntryKind, string>;
/** Overlays that carry data: prefix + encoded data. */
const DATA_PREFIX = { uebernehmen: "#uebernehmen/" } satisfies Record<DataKind, string>;
const PLAIN_KINDS = Object.keys(PLAIN_HASH) as PlainKind[];
const ENTRY_KINDS = Object.keys(ENTRY_PREFIX) as EntryKind[];
const DATA_KINDS = Object.keys(DATA_PREFIX) as DataKind[];

function safeDecode(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

/** The decoded text after the first matching prefix, or null (no match, empty or malformed). */
function afterPrefix<K extends string>(hash: string, prefixes: Record<K, string>, kinds: readonly K[]) {
  const kind = kinds.find((k) => hash.startsWith(prefixes[k]));
  if (!kind) return null;
  const value = safeDecode(hash.slice(prefixes[kind].length));
  return value ? { kind, value } : null;
}

/** Returns null for any hash that is not an overlay route, including a malformed parameter. */
export function parseOverlayHash(hash: string): OverlayRoute | null {
  const plain = PLAIN_KINDS.find((k) => PLAIN_HASH[k] === hash);
  if (plain) return { kind: plain };
  const entry = afterPrefix(hash, ENTRY_PREFIX, ENTRY_KINDS);
  if (entry) return { kind: entry.kind, id: entry.value };
  const data = afterPrefix(hash, DATA_PREFIX, DATA_KINDS);
  return data ? { kind: data.kind, daten: data.value } : null;
}

export function overlayHash(route: OverlayRoute): string {
  if ("id" in route) return `${ENTRY_PREFIX[route.kind]}${encodeURIComponent(route.id)}`;
  if ("daten" in route) return `${DATA_PREFIX[route.kind]}${encodeURIComponent(route.daten)}`;
  return PLAIN_HASH[route.kind];
}

/** Narrows a route to some kinds, e.g. the ones a dialog renders; null otherwise. */
export function routeOfKind<K extends OverlayKind>(
  route: OverlayRoute | null,
  kinds: readonly K[],
): Extract<OverlayRoute, { kind: K }> | null {
  return route && (kinds as readonly OverlayKind[]).includes(route.kind)
    ? (route as Extract<OverlayRoute, { kind: K }>)
    : null;
}
