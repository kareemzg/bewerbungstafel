import { describe, expect, it } from "vitest";
import { parseDate } from "@/shared/i18n";
import { toLocalIsoDate } from "./date";

describe("toLocalIsoDate", () => {
  it("writes the local day with leading zeros, also late in the evening", () => {
    expect(toLocalIsoDate(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });

  it("round-trips with parseDate", () => {
    expect(toLocalIsoDate(parseDate("2026-12-03"))).toBe("2026-12-03");
  });
});
