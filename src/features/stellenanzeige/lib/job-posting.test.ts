import { describe, expect, it } from "vitest";
import { LEVER, PERSONIO, STEPSTONE } from "./fixtures";
import { cleanText, vorlageAusJobPosting } from "./job-posting";

describe("vorlageAusJobPosting", () => {
  it("reads a StepStone ad", () => {
    expect(vorlageAusJobPosting(STEPSTONE, "https://www.stepstone.de/ad-1.html")).toEqual({
      firma: "Elbwerk Solutions GmbH",
      rolle: "Software Developer Frontend (m/w/d)",
      ort: "Hamburg",
      typ: "festanstellung",
      frist: "2027-01-12",
      link: "https://www.stepstone.de/ad-1.html",
    });
  });

  it("reads a Personio ad (type as a list, & in the title)", () => {
    expect(vorlageAusJobPosting(PERSONIO, "https://rheinsicht.jobs.personio.de/job/1")).toEqual({
      firma: "Rheinsicht AG",
      rolle: "Frontend Developer (m/w/d) Video & Development",
      ort: "Aachen",
      typ: "festanstellung",
      link: "https://rheinsicht.jobs.personio.de/job/1",
    });
  });

  it("reads a Lever ad (Full-Time, entity, several places)", () => {
    expect(vorlageAusJobPosting(LEVER)).toEqual({
      firma: "Kieznetz",
      rolle: "Customer Implementation Manager (API & SDK) - Germany",
      ort: "Hamburg, Munich, Berlin, Germany",
      typ: "festanstellung",
    });
  });

  it("falls back to the posting's url, and only takes http(s)", () => {
    expect(vorlageAusJobPosting(STEPSTONE).link).toBe(STEPSTONE.url);
    expect(vorlageAusJobPosting({ url: "javascript:alert(1)" }, "ftp://x")).toEqual({});
  });

  it("returns nothing for a page without a posting", () => {
    expect(vorlageAusJobPosting(null)).toEqual({});
    expect(vorlageAusJobPosting("text")).toEqual({});
    expect(vorlageAusJobPosting(null, "https://example.org/job")).toEqual({ link: "https://example.org/job" });
  });

  it("marks fully remote jobs and freelance contracts", () => {
    const v = vorlageAusJobPosting({ jobLocationType: "TELECOMMUTE", employmentType: ["CONTRACTOR"] });
    expect(v).toEqual({ modus: "remote", typ: "freelance" });
  });

  it("leaves mixed employment types open", () => {
    expect(vorlageAusJobPosting({ employmentType: ["FULL_TIME", "CONTRACTOR"] }).typ).toBeUndefined();
  });

  describe("salary", () => {
    const salary = (baseSalary: unknown) => vorlageAusJobPosting({ baseSalary }).gehalt;

    it("takes a range in EUR or CHF per year, month or hour", () => {
      expect(salary({ currency: "EUR", value: { minValue: 60000, maxValue: 75000, unitText: "YEAR" } })).toEqual({
        min: 60000,
        max: 75000,
        waehrung: "EUR",
        zeitraum: "jahr",
      });
      expect(salary({ currency: "chf", value: { value: "95", unitText: "HOUR" } })).toEqual({
        min: 95,
        max: undefined,
        waehrung: "CHF",
        zeitraum: "stunde",
      });
    });

    it.each([
      ["another currency", { currency: "USD", value: { value: 1, unitText: "YEAR" } }],
      ["a week or day unit", { currency: "EUR", value: { value: 900, unitText: "WEEK" } }],
      ["no unit", { currency: "EUR", value: 50000 }],
      ["min above max", { currency: "EUR", value: { minValue: 80000, maxValue: 60000, unitText: "YEAR" } }],
      ["no amount", { currency: "EUR", value: { unitText: "YEAR" } }],
    ])("drops %s", (_, baseSalary) => {
      expect(salary(baseSalary)).toBeUndefined();
    });
  });

  it("cuts long values to the field limits instead of failing", () => {
    const v = vorlageAusJobPosting({ title: "R".repeat(500), hiringOrganization: "F".repeat(500) });
    expect(v.rolle).toHaveLength(160);
    expect(v.firma).toHaveLength(120);
  });
});

describe("cleanText", () => {
  it("strips tags, decodes entities and collapses whitespace", () => {
    expect(cleanText("<b>Müller&nbsp;&amp;&#32;Söhne</b>\n &#x2013; &unknown;", 100)).toBe("Müller & Söhne – &unknown;");
  });

  it("ignores non-strings and empty text", () => {
    expect(cleanText(42, 10)).toBeUndefined();
    expect(cleanText("  <br> ", 10)).toBeUndefined();
  });
});
