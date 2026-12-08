import { describe, expect, it } from "vitest";
import { overlayHash, parseOverlayHash, routeOfKind } from "./route";

describe("parseOverlayHash", () => {
  it("reads the routes without an id", () => {
    expect(parseOverlayHash("#neu")).toEqual({ kind: "neu" });
    expect(parseOverlayHash("#einstellungen")).toEqual({ kind: "einstellungen" });
  });

  it("reads the entry routes and decodes the id", () => {
    expect(parseOverlayHash("#bearbeiten/a%2Fb%20c")).toEqual({ kind: "bearbeiten", id: "a/b c" });
    expect(parseOverlayHash("#vorbereitung/a%2Fb")).toEqual({ kind: "vorbereitung", id: "a/b" });
  });

  it("reads the data route and decodes the data", () => {
    expect(parseOverlayHash("#uebernehmen/%7B%22a%22%3A1%7D")).toEqual({ kind: "uebernehmen", daten: '{"a":1}' });
  });

  it.each([
    "",
    "#",
    "#neu/x",
    "#einstellungen/x",
    "#bearbeiten/",
    "#vorbereitung/",
    "#uebernehmen/",
    "#bearbeiten/%E0%A4%A",
    "#uebernehmen/%E0%A4%A",
    "#andere",
  ])(
    "ignores %j",
    (hash) => {
      expect(parseOverlayHash(hash)).toBeNull();
    },
  );
});

describe("overlayHash", () => {
  it("round-trips ids with reserved characters", () => {
    for (const kind of ["bearbeiten", "vorbereitung"] as const) {
      const route = { kind, id: "x/y#z?ä" };
      expect(parseOverlayHash(overlayHash(route))).toEqual(route);
    }
    const data = { kind: "uebernehmen", daten: '{"firma":"Müller & Söhne","x":"100% #1 / \\"zitat\\""}' } as const;
    expect(parseOverlayHash(overlayHash(data))).toEqual(data);
    expect(overlayHash({ kind: "neu" })).toBe("#neu");
    expect(overlayHash({ kind: "einstellungen" })).toBe("#einstellungen");
  });
});

describe("routeOfKind", () => {
  it("keeps a route of a listed kind and drops the rest", () => {
    const route = { kind: "vorbereitung", id: "a" } as const;
    expect(routeOfKind(route, ["vorbereitung"])).toBe(route);
    expect(routeOfKind(route, ["neu", "bearbeiten"])).toBeNull();
    expect(routeOfKind(null, ["neu"])).toBeNull();
  });
});
