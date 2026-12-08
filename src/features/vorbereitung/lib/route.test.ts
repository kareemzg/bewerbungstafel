import { describe, expect, it } from "vitest";
import { toVorbereitungRoute } from "./route";

describe("toVorbereitungRoute", () => {
  it("keeps the prep route and ignores the form routes", () => {
    expect(toVorbereitungRoute({ kind: "vorbereitung", id: "a" })).toEqual({ kind: "vorbereitung", id: "a" });
    expect(toVorbereitungRoute({ kind: "bearbeiten", id: "a" })).toBeNull();
    expect(toVorbereitungRoute({ kind: "neu" })).toBeNull();
    expect(toVorbereitungRoute(null)).toBeNull();
  });
});
