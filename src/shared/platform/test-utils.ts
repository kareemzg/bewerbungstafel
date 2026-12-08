import { vi, type Mock } from "vitest";
import { setPlatform, type PlatformAdapter } from "./platform";

type FakePlatform = { [K in keyof PlatformAdapter]: Mock<PlatformAdapter[K]> };

/**
 * Installs a platform with every capability stubbed (saving works, nothing is picked, storage is
 * unprotected) plus the given overrides, and returns it. Reset with `setPlatform(undefined)`.
 */
export function installFakePlatform(overrides: Partial<FakePlatform> = {}): FakePlatform {
  const platform: FakePlatform = {
    saveFile: vi.fn(async () => true),
    openFile: vi.fn(async () => null),
    speicherschutz: vi.fn(async () => "nichtZugesagt" as const),
    speicherSchuetzen: vi.fn(async () => "nichtZugesagt" as const),
    ...overrides,
  };
  setPlatform(platform);
  return platform;
}
