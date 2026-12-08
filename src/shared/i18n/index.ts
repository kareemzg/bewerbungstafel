import type { Waehrung } from "@/shared/data/schema";
import { de, type Messages } from "./de";

export type Locale = "de";
export const LOCALE: Locale = "de";
const catalog: Record<Locale, Messages> = { de };

/** Hook form so a locale switch can later move into context without touching call sites. */
export function useMessages(): Messages {
  return catalog[LOCALE];
}
export const messages = catalog[LOCALE];

const dateFmt = new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "short", year: "numeric" });
const dateShortFmt = new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "short" });

/** Parses YYYY-MM-DD as a local date (not UTC), ISO date-times as-is. */
export function parseDate(value: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
}

export function formatDate(value: string, now: Date = new Date()): string {
  const d = parseDate(value);
  return d.getFullYear() === now.getFullYear() ? dateShortFmt.format(d) : dateFmt.format(d);
}

/** Number notation per currency: Swiss amounts use the Swiss grouping (65’000). */
export const MONEY_LOCALE = { EUR: "de-DE", CHF: "de-CH" } satisfies Record<Waehrung, string>;

export function formatMoney(n: number, waehrung: Waehrung): string {
  return new Intl.NumberFormat(MONEY_LOCALE[waehrung], {
    style: "currency",
    currency: waehrung,
    maximumFractionDigits: 0,
  }).format(n);
}

export function daysBetween(from: Date, to: Date): number {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / 86_400_000);
}

export function formatRelative(value: string, now: Date = new Date()): string {
  const r = messages.relative;
  const days = daysBetween(parseDate(value), now);
  if (days <= 0) return r.heute;
  if (days === 1) return r.gestern;
  if (days < 14) return r.vorTagen(days);
  if (days < 60) return r.vorWochen(Math.floor(days / 7));
  return r.vorMonaten(Math.floor(days / 30));
}
