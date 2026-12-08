import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { isSeite, SEITEN } from "@/features/hilfe";
import { ONBOARDING_PATH } from "@/features/onboarding";

// Vitest can't compile MDX, so the help texts are checked as text: right files, working links.
const ORDNER = join(process.cwd(), "src/app/hilfe/_inhalte");
const DATEIEN = readdirSync(ORDNER).filter((f) => f.endsWith(".mdx"));
const ziele = (datei: string) =>
  [...readFileSync(join(ORDNER, datei), "utf8").matchAll(/\]\((\/[^)\s]*)\)/g)].map((t) => t[1] ?? "");

describe("help texts", () => {
  it("have exactly one MDX file per help page", () => {
    expect(DATEIEN.map((f) => f.replace(/\.mdx$/, "")).sort()).toEqual([...SEITEN].sort());
  });

  it.each(DATEIEN)("%s links only to pages that exist", (datei) => {
    for (const ziel of ziele(datei)) {
      const seite = ziel.match(/^\/hilfe\/([^#]+)/)?.[1];
      expect(ziel === ONBOARDING_PATH || ziel === "/" || (seite !== undefined && isSeite(seite)), ziel).toBe(true);
    }
  });
});
