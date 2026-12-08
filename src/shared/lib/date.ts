const pad2 = (n: number) => String(n).padStart(2, "0");

/** `YYYY-MM-DD` of the local calendar day (not UTC): the stored date format, and the inverse of `parseDate`. */
export function toLocalIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
