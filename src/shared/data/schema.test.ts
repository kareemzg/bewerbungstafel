import { describe, expect, it } from "vitest";
import { bewerbungInputSchema, exportDateiSchema, gehaltSchema } from "./schema";

describe("bewerbungInputSchema", () => {
  it("requires only firma and fills sensible defaults", () => {
    const parsed = bewerbungInputSchema.parse({ firma: "  Nordlicht  " });
    expect(parsed).toEqual({
      firma: "Nordlicht",
      rolle: "",
      ort: "",
      typ: "festanstellung",
      status: "noch_nicht_beworben",
      stack: [],
      luecken: [],
      notiz: "",
      ansprechperson: "",
    });
  });

  it("rejects an empty firma", () => {
    const res = bewerbungInputSchema.safeParse({ firma: "   " });
    expect(res.success).toBe(false);
    expect(res.error?.issues[0]?.message).toBe("firma_pflicht");
  });

  it("rejects unknown status values", () => {
    expect(bewerbungInputSchema.safeParse({ firma: "A", status: "eingestellt" }).success).toBe(false);
  });

  it("only accepts http(s) links", () => {
    expect(bewerbungInputSchema.safeParse({ firma: "A", link: "https://example.com/job" }).success).toBe(true);
    expect(bewerbungInputSchema.safeParse({ firma: "A", link: "javascript:alert(1)" }).success).toBe(false);
    expect(bewerbungInputSchema.safeParse({ firma: "A", link: "ftp://example.com" }).success).toBe(false);
  });

  it("dedupes tags case-insensitively and trims them", () => {
    const parsed = bewerbungInputSchema.parse({ firma: "A", stack: ["React", " react ", "Go"] });
    expect(parsed.stack).toEqual(["react", "Go"]);
  });

  it("validates dates as YYYY-MM-DD", () => {
    expect(bewerbungInputSchema.safeParse({ firma: "A", frist: "2026-12-24" }).success).toBe(true);
    expect(bewerbungInputSchema.safeParse({ firma: "A", frist: "24.12.2026" }).success).toBe(false);
  });
});

describe("gehaltSchema", () => {
  it("defaults currency and period", () => {
    expect(gehaltSchema.parse({ min: 60000 })).toEqual({ min: 60000, waehrung: "EUR", zeitraum: "jahr" });
  });

  it("rejects min > max", () => {
    expect(gehaltSchema.safeParse({ min: 90000, max: 60000 }).success).toBe(false);
  });
});

describe("exportDateiSchema", () => {
  it("rejects files from other apps or versions", () => {
    const base = { exportiertAm: new Date().toISOString(), bewerbungen: [] };
    expect(exportDateiSchema.safeParse({ ...base, app: "bewerbungstafel", version: 1 }).success).toBe(true);
    expect(exportDateiSchema.safeParse({ ...base, app: "other", version: 1 }).success).toBe(false);
    expect(exportDateiSchema.safeParse({ ...base, app: "bewerbungstafel", version: 2 }).success).toBe(false);
  });
});
