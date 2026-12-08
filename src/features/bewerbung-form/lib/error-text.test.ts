import { describe, expect, it } from "vitest";
import { messages } from "@/shared/i18n";
import { errorText } from "./error-text";

const m = messages.form.errors;

describe("errorText", () => {
  it("translates message codes first", () => {
    expect(errorText("gehalt.max", "gehalt_min_max")).toBe(m.gehalt_min_max);
    expect(errorText("firma", "firma_pflicht")).toBe(m.firma_pflicht);
  });

  it("falls back to a text per field", () => {
    expect(errorText("gehalt.min", "Invalid input: expected number, received NaN")).toBe(m.betrag);
    expect(errorText("link", "Invalid URL")).toBe(m.link);
  });

  it("uses a generic text for anything else", () => {
    expect(errorText("rolle", "Too big")).toBe(m.generic);
    expect(errorText("rolle", undefined)).toBe(m.generic);
  });
});
