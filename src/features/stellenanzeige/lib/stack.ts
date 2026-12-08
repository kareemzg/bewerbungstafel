import { cleanText, isRecord } from "./job-posting";
import { EXACT_CASE, ONLY_BY_ALIAS, TECH_TERMS } from "./tech-terms";

/** More would be noise; the user can still type the rest. */
export const MAX_VORSCHLAEGE = 20;

/** Spaces and hyphens inside a term are interchangeable: "React Native", "React-Native". */
const key = (s: string) => s.toLowerCase().replace(/[\s-]+/g, " ");
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const pattern = (alias: string) => alias.split(/[\s-]+/).map(escape).join(String.raw`[\s-]+`);

/**
 * Not inside a word, a version or a file name: "JavaScript" is no "Java", "Vue.js" no "JS",
 * "ASP.NET" no ".NET", "C++" no "C". A hyphen is fine, as in "React-Erfahrung".
 */
const BEFORE = String.raw`(?<![\p{L}\p{N}_.])`;
const AFTER = String.raw`(?![\p{L}\p{N}_#+])`;

type Matcher = { re: RegExp; names: Map<string, string>; normalize: (s: string) => string };

function matcher(entries: [alias: string, name: string][], flags: string, normalize: (s: string) => string): Matcher {
  const names = new Map(entries.map(([alias, name]) => [normalize(alias), name]));
  // Longest first, so "React Native" wins over "React" and "GitHub Actions" over "GitHub".
  const aliases = [...new Set(entries.map(([alias]) => alias))].sort((a, b) => b.length - a.length);
  const re = new RegExp(`${BEFORE}(?:${aliases.map(pattern).join("|")})${AFTER}`, flags);
  return { re, names, normalize };
}

const exact = (s: string) => s.replace(/[\s-]+/g, " ");
const anyCase = TECH_TERMS.flatMap(([name, ...aliases]) => {
  const own = ONLY_BY_ALIAS.has(name) || EXACT_CASE.has(name) ? [] : [name];
  return [...own, ...aliases].map((alias): [string, string] => [alias, name]);
});
const MATCHERS: Matcher[] = [
  matcher(anyCase, "giu", key),
  matcher(
    TECH_TERMS.filter(([name]) => EXACT_CASE.has(name)).map(([name]) => [name, name]),
    "gu",
    exact,
  ),
];

type Hit = { start: number; end: number; name: string };

function hits({ re, names, normalize }: Matcher, text: string): Hit[] {
  return [...text.matchAll(re)].flatMap((m) => {
    const name = names.get(normalize(m[0]));
    return name ? [{ start: m.index, end: m.index + m[0].length, name }] : [];
  });
}

/** The known technologies named in `text`, in order of first mention, each once. */
export function findTech(text: string): string[] {
  const all = MATCHERS.flatMap((m) => hits(m, text)).sort((a, b) => a.start - b.start || b.end - a.end);
  const names = new Set<string>();
  let taken = 0;
  for (const hit of all) {
    if (hit.start < taken) continue;
    taken = hit.end;
    names.add(hit.name);
  }
  return [...names].slice(0, MAX_VORSCHLAEGE);
}

/** Strings in a JSON-LD value: a text, a list of texts, or things with a name (`DefinedTerm`). */
function texts(value: unknown, depth = 0): string[] {
  if (depth > 3) return [];
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap((v) => texts(v, depth + 1));
  if (!isRecord(value)) return [];
  return [...texts(value.name, depth + 1), ...texts(value.description, depth + 1)];
}

const FELDER = ["title", "description", "skills", "qualifications", "responsibilities", "experienceRequirements"] as const;

/**
 * Stack suggestions for a handed-over ad: dictionary names only, never the ad's own words, so
 * untrusted text can't put anything else in the list. They are offered, never applied.
 */
export function stackAusAnzeige(posting: unknown, text: unknown): string[] {
  const p = isRecord(posting) ? posting : {};
  const quellen = [...FELDER.flatMap((k) => texts(p[k])), ...texts(text)];
  return findTech(quellen.map((t) => cleanText(t, 20_000) ?? "").join("\n"));
}
