import { describe, expect, it } from "vitest";
import { formUebernahme } from "./uebernahme";

const daten = (posting: unknown, text = "", v = 2) => JSON.stringify({ v, url: "https://example.org/job", posting, text });
const POSTING = { "@type": "JobPosting", title: "Frontend Developer", hiringOrganization: { name: "Elbwerk" } };

describe("formUebernahme", () => {
  it("names the taken-over fields and pre-fills them with the link", () => {
    const u = formUebernahme(daten(POSTING));
    expect(u.hinweis).toBe("Aus der Anzeige übernommen: Firma, Rolle. Prüf die Angaben vor dem Speichern.");
    expect(u.prefill).toEqual({ firma: "Elbwerk", rolle: "Frontend Developer", link: "https://example.org/job" });
    expect(u.stackVorschlaege).toEqual([]);
  });

  it("offers the stack found in the ad without pre-filling it, and says where", () => {
    const u = formUebernahme(daten(POSTING, "Du arbeitest mit React und TypeScript."));
    expect(u.stackVorschlaege).toEqual(["React", "TypeScript"]);
    expect(u.prefill).not.toHaveProperty("stack");
    expect(u.hinweis).toMatch(/Prüf die Angaben vor dem Speichern\. Unter Stack stehen Vorschläge aus dem Anzeigentext\.$/);
  });

  it("gives a separate tip to drag the bookmarklet again when it is an old one", () => {
    const u = formUebernahme(daten(POSTING, "", 1));
    expect(u.tipp).toMatch(/^Dein Lesezeichen „Zur Bewerbungstafel“ ist veraltet/);
    expect(u.hinweis).toBe("Aus der Anzeige übernommen: Firma, Rolle. Prüf die Angaben vor dem Speichern.");
  });

  it("gives no tip for a current bookmarklet, or when the page had no job data anyway", () => {
    expect(formUebernahme(daten(POSTING)).tipp).toBeNull();
    expect(formUebernahme(daten(null, "", 1)).tipp).toBeNull();
  });

  it("says when the page had no job data, keeping the link", () => {
    const u = formUebernahme(daten(null));
    expect(u.hinweis).toMatch(/^Diese Seite liefert keine Stellendaten/);
    expect(u.prefill).toEqual({ link: "https://example.org/job" });
  });

  it("says when the data can't be read, and fills nothing", () => {
    expect(formUebernahme("{kaputt")).toEqual({
      hinweis: "Die übergebenen Daten waren nicht lesbar. Füll die Bewerbung bitte von Hand aus.",
      tipp: null,
      prefill: {},
      stackVorschlaege: [],
    });
  });
});
