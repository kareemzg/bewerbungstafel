import { describe, expect, it } from "vitest";
import { BESCHREIBUNG, STEPSTONE } from "./fixtures";
import { MAX_PAYLOAD_LENGTH, PAYLOAD_VERSION, readUebernahme } from "./payload";

const daten = (payload: unknown) => JSON.stringify(payload);
const URL = "https://www.stepstone.de/ad-1.html";

describe("readUebernahme", () => {
  it("maps a hand-over with a posting and lists the filled fields", () => {
    const result = readUebernahme(daten({ v: PAYLOAD_VERSION, url: URL, posting: STEPSTONE, text: "" }));
    expect(result).toMatchObject({
      status: "gefunden",
      felder: ["firma", "rolle", "ort", "typ", "frist"],
      vorlage: { firma: "Elbwerk Solutions GmbH", link: URL },
      veraltet: false,
    });
  });

  it("offers the technologies named in the handed-over text", () => {
    const result = readUebernahme(daten({ v: PAYLOAD_VERSION, url: URL, posting: STEPSTONE, text: BESCHREIBUNG }));
    expect(result.stack.slice(0, 3)).toEqual(["React", "TypeScript", "React Native"]);
  });

  it("still reads a version 1 hand-over and marks it as from an old bookmarklet", () => {
    expect(readUebernahme(daten({ v: 1, url: URL, posting: STEPSTONE }))).toMatchObject({
      status: "gefunden",
      vorlage: { firma: "Elbwerk Solutions GmbH" },
      stack: [],
      veraltet: true,
    });
  });

  it("keeps the link when the page had no posting", () => {
    expect(readUebernahme(daten({ v: PAYLOAD_VERSION, url: "https://example.org/job", posting: null, text: "" }))).toEqual({
      status: "keineDaten",
      vorlage: { link: "https://example.org/job" },
      stack: [],
      veraltet: false,
    });
  });

  it.each([
    ["not JSON", "{kaputt"],
    ["an unknown version", daten({ v: 3, url: "https://example.org", posting: null })],
    ["a missing url", daten({ v: PAYLOAD_VERSION, posting: STEPSTONE })],
    ["something huge", daten({ v: PAYLOAD_VERSION, url: "https://example.org", posting: null, text: "x".repeat(MAX_PAYLOAD_LENGTH) })],
  ])("refuses %s", (_, text) => {
    expect(readUebernahme(text)).toEqual({ status: "unlesbar", vorlage: {}, stack: [], veraltet: false });
  });
});
