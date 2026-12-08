import type { Waehrung } from "@/shared/data/schema";
import { MONEY_LOCALE } from "@/shared/i18n";

/** German notation: thousands dots, decimal comma (`65.000`, `65000`, `85,50`, `65.000,50`). */
const GERMAN = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?$/;
/** A single dot that is not a thousands separator reads as a decimal point (`85.5`). */
const DOT_DECIMAL = /^\d+\.\d+$/;
/** Spaces (incl. narrow no-break), Swiss apostrophes and the euro sign are ignored. */
const IGNORED = /[\s  '’€]/g;

/** Parses a typed amount. Empty input is `undefined`, unreadable input is `NaN`. */
export function parseAmount(raw: string): number | undefined {
  const value = raw.replace(IGNORED, "");
  if (value === "") return undefined;
  const german = GERMAN.exec(value);
  if (german) {
    const [, integer = "", fraction = "0"] = german;
    return Number(`${integer.replaceAll(".", "")}.${fraction}`);
  }
  return DOT_DECIMAL.test(value) ? Number(value) : Number.NaN;
}

/** Formats a stored amount for the input, in the notation of its currency. */
export function formatAmount(value: number | undefined, waehrung: Waehrung): string {
  if (value === undefined) return "";
  return new Intl.NumberFormat(MONEY_LOCALE[waehrung], { maximumFractionDigits: 2 }).format(value);
}
