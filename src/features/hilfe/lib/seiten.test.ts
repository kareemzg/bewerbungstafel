import { describe, expect, it } from "vitest";
import { isSeite, naechsteSeite, seitePfad, SEITEN } from "./seiten";

describe("SEITEN", () => {
  it("lists the help pages in menu order", () => {
    expect(SEITEN).toEqual(["bewerbungen", "uebersicht", "anzeigen", "vorbereitung", "daten"]);
  });
});

describe("isSeite", () => {
  it("accepts a page key and rejects anything else", () => {
    expect(isSeite("daten")).toBe(true);
    expect(isSeite("titel")).toBe(false);
    expect(isSeite("toString")).toBe(false);
  });
});

describe("seitePfad", () => {
  it("puts the page under /hilfe", () => {
    expect(seitePfad("anzeigen")).toBe("/hilfe/anzeigen");
  });
});

describe("naechsteSeite", () => {
  it("is the next page in the menu, and null after the last", () => {
    expect(naechsteSeite("bewerbungen")).toBe("uebersicht");
    expect(naechsteSeite("daten")).toBeNull();
  });
});
