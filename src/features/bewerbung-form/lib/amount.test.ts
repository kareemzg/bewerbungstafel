import { describe, expect, it } from "vitest";
import { formatAmount, parseAmount } from "./amount";

describe("parseAmount", () => {
  it.each([
    ["65000", 65000],
    ["65.000", 65000],
    ["1.250.000", 1250000],
    ["65 000", 65000],
    ["65’000", 65000],
    ["65'000", 65000],
    ["65.000 €", 65000],
    ["85,50", 85.5],
    ["65.000,50", 65000.5],
    ["85.5", 85.5],
    [" 0 ", 0],
  ])("reads %j as %d", (raw, expected) => {
    expect(parseAmount(raw)).toBe(expected);
  });

  it("treats empty input as no value", () => {
    expect(parseAmount("")).toBeUndefined();
    expect(parseAmount("   ")).toBeUndefined();
  });

  it.each(["abc", "65k", "-5", "6,5,0", "65.00.0", "1.2.3"])("rejects %j", (raw) => {
    expect(parseAmount(raw)).toBeNaN();
  });
});

describe("formatAmount", () => {
  it("formats in the notation of the currency and round-trips", () => {
    expect(formatAmount(65000, "EUR")).toBe("65.000");
    expect(parseAmount(formatAmount(65000, "CHF"))).toBe(65000);
    expect(formatAmount(85.5, "EUR")).toBe("85,5");
  });

  it("leaves a missing amount empty", () => {
    expect(formatAmount(undefined, "EUR")).toBe("");
  });
});
