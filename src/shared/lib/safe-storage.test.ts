import { afterEach, describe, expect, it, vi } from "vitest";
import { safeStorage } from "./safe-storage";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("safeStorage", () => {
  it("reads and writes localStorage as JSON", async () => {
    const storage = safeStorage()!;
    await storage.setItem("k", { state: { a: 1 }, version: 0 });
    expect(localStorage.getItem("k")).toBe('{"state":{"a":1},"version":0}');
    expect(await storage.getItem("k")).toEqual({ state: { a: 1 }, version: 0 });
  });

  it("falls back to a no-op store when localStorage is blocked", async () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    const storage = safeStorage()!;
    await storage.setItem("k", { state: {}, version: 0 });
    expect(await storage.getItem("k")).toBeNull();
  });
});
