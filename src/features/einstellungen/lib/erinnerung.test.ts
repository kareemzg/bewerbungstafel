import { describe, expect, it } from "vitest";
import { pauseEnde, sicherungFaellig, type SicherungStand } from "./erinnerung";

const now = new Date("2026-12-20T12:00:00.000Z");
const tageVorher = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();
const eintrag = (erstellt: number, geaendert = erstellt) => ({
  erstelltAm: tageVorher(erstellt),
  geaendertAm: tageVorher(geaendert),
});

const stand = (overrides: Partial<SicherungStand> = {}): SicherungStand => ({
  eintraege: [eintrag(20, 1)],
  erinnerung: "zweiWochen",
  letzteSicherung: tageVorher(15),
  pausiertBis: null,
  now,
  ...overrides,
});

describe("sicherungFaellig", () => {
  it("is due once the interval has passed and something changed since", () => {
    expect(sicherungFaellig(stand())).toEqual({ tageSeit: 15 });
  });

  it("counts from the first entry when there was never a backup", () => {
    expect(sicherungFaellig(stand({ letzteSicherung: null, eintraege: [eintrag(14), eintrag(3)] }))).toEqual({
      tageSeit: null,
    });
    expect(sicherungFaellig(stand({ letzteSicherung: null, eintraege: [eintrag(13)] }))).toBeNull();
  });

  it.each([
    ["the interval hasn't passed (day 13 of 14)", stand({ letzteSicherung: tageVorher(13) })],
    ["nothing changed since the last backup", stand({ eintraege: [eintrag(20, 16)] })],
    ["there are no own entries", stand({ eintraege: [] })],
    ["reminders are off", stand({ erinnerung: "aus" })],
    ["it is paused", stand({ pausiertBis: new Date(now.getTime() + 1000).toISOString() })],
  ])("stays quiet when %s", (_, s) => {
    expect(sicherungFaellig(s)).toBeNull();
  });

  it("comes back when the pause is over", () => {
    expect(sicherungFaellig(stand({ pausiertBis: now.toISOString() }))).toEqual({ tageSeit: 15 });
  });

  it.each([
    ["woche", 7],
    ["monat", 30],
  ] as const)("uses the %s interval (%i days)", (erinnerung, tage) => {
    expect(sicherungFaellig(stand({ erinnerung, letzteSicherung: tageVorher(tage - 1) }))).toBeNull();
    expect(sicherungFaellig(stand({ erinnerung, letzteSicherung: tageVorher(tage) }))).toEqual({ tageSeit: tage });
  });
});

describe("pauseEnde", () => {
  it("is three days later", () => {
    expect(pauseEnde(now).toISOString()).toBe("2026-12-23T12:00:00.000Z");
  });
});
