import { describe, expect, it } from "vitest";
import { toSettingsRoute } from "./route";

describe("toSettingsRoute", () => {
  it("keeps the settings route only", () => {
    expect(toSettingsRoute({ kind: "einstellungen" })).toEqual({ kind: "einstellungen" });
    expect(toSettingsRoute({ kind: "neu" })).toBeNull();
    expect(toSettingsRoute({ kind: "vorbereitung", id: "a" })).toBeNull();
    expect(toSettingsRoute(null)).toBeNull();
  });
});
