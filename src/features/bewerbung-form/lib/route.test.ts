import { describe, expect, it } from "vitest";
import { toFormRoute } from "./route";

describe("toFormRoute", () => {
  it("keeps the add and edit routes and ignores other overlays", () => {
    expect(toFormRoute({ kind: "neu" })).toEqual({ kind: "neu" });
    expect(toFormRoute({ kind: "bearbeiten", id: "a" })).toEqual({ kind: "bearbeiten", id: "a" });
    expect(toFormRoute({ kind: "vorbereitung", id: "a" })).toBeNull();
    expect(toFormRoute(null)).toBeNull();
  });
});
