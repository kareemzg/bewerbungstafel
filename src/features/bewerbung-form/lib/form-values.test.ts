import { describe, expect, it } from "vitest";
import { makeBewerbung } from "@/shared/data/test-utils";
import { formSchema, normalizeLink, toFormPrefill, toFormValues, toInput } from "./form-values";

const issuePaths = (values: unknown) => {
  const result = formSchema.safeParse(values);
  return result.success ? [] : result.error.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
};

describe("toFormValues", () => {
  it("starts a new entry with defaults", () => {
    expect(toFormValues()).toMatchObject({
      firma: "",
      modus: "",
      typ: "festanstellung",
      status: "noch_nicht_beworben",
      gehalt: { min: "", max: "", waehrung: "EUR", zeitraum: "jahr" },
      stack: [],
    });
  });

  it("fills the form from an entry and formats amounts", () => {
    const entry = makeBewerbung({
      firma: "Acme",
      modus: "hybrid",
      gehalt: { min: 60000, max: 72000.5, waehrung: "EUR", zeitraum: "jahr" },
      stack: ["React"],
    });
    expect(toFormValues(entry)).toMatchObject({
      modus: "hybrid",
      gehalt: { min: "60.000", max: "72.000,5" },
      stack: ["React"],
    });
  });

  it("copies tag lists so editing never mutates the entry", () => {
    const entry = makeBewerbung({ firma: "Acme", stack: ["React"] });
    toFormValues(entry).stack.push("Vue");
    expect(entry.stack).toEqual(["React"]);
  });
});

describe("toFormPrefill", () => {
  it("gives just the given fields, amounts in the input format", () => {
    const prefill = toFormPrefill({ firma: "Elbwerk", modus: "remote", gehalt: { min: 60000, waehrung: "CHF", zeitraum: "monat" } });
    expect(Object.keys(prefill)).toEqual(["firma", "modus", "gehalt"]);
    expect(prefill).toMatchObject({ firma: "Elbwerk", modus: "remote", gehalt: { max: "", waehrung: "CHF", zeitraum: "monat" } });
    expect(prefill.gehalt?.min).toMatch(/^60\D?000$/);
    expect(toFormPrefill({})).toEqual({});
  });
});

describe("toInput", () => {
  it("turns blank optional fields into undefined", () => {
    const input = toInput({ ...toFormValues(), firma: "Acme", datum: " ", link: "" });
    expect(input).toMatchObject({ modus: undefined, datum: undefined, frist: undefined, link: undefined, gehalt: undefined });
  });

  it("keeps a salary when only one bound is given", () => {
    const values = toFormValues();
    values.gehalt.min = "60.000";
    expect(toInput(values).gehalt).toEqual({ min: 60000, max: undefined, waehrung: "EUR", zeitraum: "jahr" });
  });

  it("round-trips an entry through the form unchanged", () => {
    const entry = makeBewerbung({
      firma: "Acme",
      modus: "remote",
      link: "https://firma.de/jobs/1",
      datum: "2026-11-02",
      gehalt: { min: 85, max: 95, waehrung: "CHF", zeitraum: "stunde" },
    });
    const output = formSchema.parse(toFormValues(entry));
    const { id: _i, verlauf: _v, erstelltAm: _e, geaendertAm: _g, ...editable } = entry;
    expect(output).toEqual(editable);
  });
});

describe("normalizeLink", () => {
  it("adds https:// to a bare domain and keeps full URLs", () => {
    expect(normalizeLink(" firma.de/jobs ")).toBe("https://firma.de/jobs");
    expect(normalizeLink("http://firma.de")).toBe("http://firma.de");
    expect(normalizeLink("  ")).toBeUndefined();
  });
});

describe("formSchema", () => {
  it("requires the company", () => {
    expect(issuePaths(toFormValues())).toEqual([{ path: "firma", message: "firma_pflicht" }]);
  });

  it("reports salary problems on the right field", () => {
    const values = { ...toFormValues(), firma: "Acme" };
    values.gehalt.min = "70.000";
    values.gehalt.max = "60.000";
    expect(issuePaths(values)).toEqual([{ path: "gehalt.max", message: "gehalt_min_max" }]);

    values.gehalt.max = "viel";
    expect(issuePaths(values).map((i) => i.path)).toEqual(["gehalt.max"]);
  });

  it("rejects links that are not http(s)", () => {
    const values = { ...toFormValues(), firma: "Acme", link: "javascript:alert(1)" };
    expect(issuePaths(values).map((i) => i.path)).toEqual(["link"]);
  });
});
