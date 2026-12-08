import { describe, expect, it, vi } from "vitest";
import { speicherSchuetzen, speicherschutz } from "./web-storage";

const storage = (persisted: () => Promise<boolean>, persist: () => Promise<boolean>) => ({
  persisted: vi.fn(persisted),
  persist: vi.fn(persist),
});

describe("speicherschutz", () => {
  it.each([
    [true, "dauerhaft"],
    [false, "nichtZugesagt"],
  ] as const)("reads %s as %s without asking", async (granted, expected) => {
    const s = storage(() => Promise.resolve(granted), () => Promise.resolve(true));
    await expect(speicherschutz(s)).resolves.toBe(expected);
    expect(s.persist).not.toHaveBeenCalled();
  });

  it("can't say without the Storage API or when it fails", async () => {
    await expect(speicherschutz(undefined)).resolves.toBe("nichtVerfuegbar");
    const failing = storage(() => Promise.reject(new Error("blocked")), () => Promise.resolve(true));
    await expect(speicherschutz(failing)).resolves.toBe("nichtVerfuegbar");
  });
});

describe("speicherSchuetzen", () => {
  it.each([
    [true, "dauerhaft"],
    [false, "nichtZugesagt"],
  ] as const)("asks and reports %s as %s", async (granted, expected) => {
    const s = storage(() => Promise.resolve(false), () => Promise.resolve(granted));
    await expect(speicherSchuetzen(s)).resolves.toBe(expected);
    expect(s.persist).toHaveBeenCalledOnce();
  });

  it("never rejects", async () => {
    await expect(speicherSchuetzen(undefined)).resolves.toBe("nichtVerfuegbar");
    const failing = storage(() => Promise.resolve(false), () => Promise.reject(new Error("nope")));
    await expect(speicherSchuetzen(failing)).resolves.toBe("nichtVerfuegbar");
  });
});
