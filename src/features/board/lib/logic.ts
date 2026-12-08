import { STATUSES, type Bewerbung, type Status } from "@/shared/data/schema";
import { daysBetween, parseDate } from "@/shared/i18n";
import { KANBAN_GRUPPEN, STATUS_META, type KanbanGruppe } from "@/shared/status/meta";

export const FOLLOW_UP_DAYS = 21;

export const COUNTER_SETS = {
  laufend: ["abgeschickt", "warte_auf_antwort", "gespraech_vereinbart", "zweites_gespraech", "angebot"],
  imGespraech: ["gespraech_vereinbart", "zweites_gespraech"],
  absagen: ["absage"],
} as const satisfies Record<string, readonly Status[]>;

export type CounterKey = "gesamt" | keyof typeof COUNTER_SETS;

/** The filter each preset tab applies; "gesamt" clears the filter. */
export const PRESET_FILTERS = { gesamt: [], ...COUNTER_SETS } as const satisfies Record<CounterKey, readonly Status[]>;

/** Statuses where silence from the company means you should follow up. */
export const FOLLOW_UP_STATUSES: readonly Status[] = [
  "abgeschickt",
  "warte_auf_antwort",
  "gespraech_vereinbart",
  "zweites_gespraech",
];

export function filterByStatus(apps: readonly Bewerbung[], filter: ReadonlySet<Status>): Bewerbung[] {
  return filter.size === 0 ? [...apps] : apps.filter((a) => filter.has(a.status));
}

/** Most recent activity first; ties broken by company name (German collation). */
export function sortByActivity(apps: readonly Bewerbung[]): Bewerbung[] {
  const collator = new Intl.Collator("de", { sensitivity: "base" });
  return [...apps].sort(
    (a, b) => b.geaendertAm.localeCompare(a.geaendertAm) || collator.compare(a.firma, b.firma),
  );
}

export function countByStatus(apps: readonly Bewerbung[]): Record<Status, number> {
  const counts = Object.fromEntries(Object.keys(STATUS_META).map((s) => [s, 0])) as Record<Status, number>;
  for (const a of apps) counts[a.status] += 1;
  return counts;
}

export function counters(apps: readonly Bewerbung[]): Record<CounterKey, number> {
  const byStatus = countByStatus(apps);
  const sum = (set: readonly Status[]) => set.reduce((n, s) => n + byStatus[s], 0);
  return {
    gesamt: apps.length,
    laufend: sum(COUNTER_SETS.laufend),
    imGespraech: sum(COUNTER_SETS.imGespraech),
    absagen: sum(COUNTER_SETS.absagen),
  };
}

/** The counter whose status set equals the current filter, if any. */
export function activeCounter(filter: ReadonlySet<Status>): CounterKey | null {
  if (filter.size === 0) return "gesamt";
  for (const [key, set] of Object.entries(COUNTER_SETS) as [CounterKey, readonly Status[]][]) {
    if (set.length === filter.size && set.every((s) => filter.has(s))) return key;
  }
  return null;
}

/** Statuses of a selection that matches no preset (shown as one removable chip); empty otherwise. */
export function customStatuses(filter: ReadonlySet<Status>): Status[] {
  return activeCounter(filter) === null ? STATUSES.filter((s) => filter.has(s)) : [];
}

/**
 * What the board shows: filtered + sorted by activity, except that while a card is open
 * (`pinnedId`) it stays visible even if it no longer matches the filter, and the previous
 * order is kept so nothing jumps under the user's cursor. New ids appear at the top.
 */
export function visibleApplications(
  apps: readonly Bewerbung[],
  filter: ReadonlySet<Status>,
  pinnedId: string | null,
  previousOrder: readonly string[],
): Bewerbung[] {
  const visible = sortByActivity(
    filter.size === 0 ? apps : apps.filter((a) => filter.has(a.status) || a.id === pinnedId),
  );
  if (pinnedId === null || !previousOrder.includes(pinnedId)) return visible;
  const pos = new Map(previousOrder.map((id, i) => [id, i]));
  return visible.sort((a, b) => (pos.get(a.id) ?? -1) - (pos.get(b.id) ?? -1));
}

/** When the current status was set: last verlauf entry, else Bewerbungsdatum, else creation. */
export function lastStatusChange(app: Bewerbung): string {
  return app.verlauf.at(-1)?.am ?? app.datum ?? app.erstelltAm;
}

/** Days since the last status change, or null if no follow-up is due. */
export function followUpDue(app: Bewerbung, now: Date = new Date(), days = FOLLOW_UP_DAYS): number | null {
  if (!FOLLOW_UP_STATUSES.includes(app.status)) return null;
  const since = daysBetween(parseDate(lastStatusChange(app)), now);
  return since >= days ? since : null;
}

export function groupForKanban(apps: readonly Bewerbung[]): Record<KanbanGruppe, Bewerbung[]> {
  const groups = Object.fromEntries(KANBAN_GRUPPEN.map((g) => [g, [] as Bewerbung[]])) as Record<
    KanbanGruppe,
    Bewerbung[]
  >;
  for (const a of apps) groups[STATUS_META[a.status].gruppe].push(a);
  return groups;
}
