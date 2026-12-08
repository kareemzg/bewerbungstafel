import { describe, expect, it } from "vitest";
import { buildDemoData, isDemoId } from "./demo";
import { bewerbungSchema } from "./schema";

describe("demo data", () => {
  const demo = buildDemoData(new Date("2026-11-30T12:00:00.000Z"));

  it("is valid and marked as demo", () => {
    for (const entry of demo) {
      expect(bewerbungSchema.parse(entry)).toEqual(entry);
      expect(isDemoId(entry.id)).toBe(true);
    }
  });

  it("does not mark ids of real entries as demo", () => {
    expect(isDemoId(crypto.randomUUID())).toBe(false);
    expect(isDemoId("Demo GmbH")).toBe(false);
  });
});
