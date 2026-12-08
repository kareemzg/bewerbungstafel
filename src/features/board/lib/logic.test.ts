import { describe, expect, it } from "vitest";
import { buildDemoData } from "@/shared/data/demo";
import type { Status } from "@/shared/data/schema";
import { makeBewerbung } from "@/shared/data/test-utils";
import {
  activeCounter,
  COUNTER_SETS,
  counters,
  customStatuses,
  filterByStatus,
  followUpDue,
  groupForKanban,
  PRESET_FILTERS,
  sortByActivity,
  visibleApplications,
} from "./logic";

const now = new Date("2026-11-30T12:00:00.000Z");
const demo = buildDemoData(now);

describe("filterByStatus", () => {
  it("returns everything for an empty filter", () => {
    expect(filterByStatus(demo, new Set())).toHaveLength(demo.length);
  });
  it("keeps only matching statuses", () => {
    const res = filterByStatus(demo, new Set<Status>(["absage", "angebot"]));
    expect(res.map((a) => a.status).sort()).toEqual(["absage", "angebot"]);
  });
});

describe("sortByActivity", () => {
  it("puts the most recently changed first and breaks ties by firma", () => {
    const a = makeBewerbung({ firma: "Beta", geaendertAm: "2026-11-02T00:00:00.000Z" });
    const b = makeBewerbung({ firma: "Alpha", geaendertAm: "2026-11-02T00:00:00.000Z" });
    const c = makeBewerbung({ firma: "Älter", geaendertAm: "2026-10-01T00:00:00.000Z" });
    expect(sortByActivity([c, a, b]).map((x) => x.firma)).toEqual(["Alpha", "Beta", "Älter"]);
  });
});

describe("counters", () => {
  it("counts the demo pipeline", () => {
    expect(counters(demo)).toEqual({ gesamt: 8, laufend: 4, imGespraech: 2, absagen: 1 });
  });
  it("does not count a withdrawn ad as a rejection", () => {
    expect(counters([makeBewerbung({ firma: "X", status: "zurueckgezogen" })]).absagen).toBe(0);
  });
});

describe("activeCounter", () => {
  it("maps filters back to counters", () => {
    expect(activeCounter(new Set())).toBe("gesamt");
    expect(activeCounter(new Set(COUNTER_SETS.imGespraech))).toBe("imGespraech");
    expect(activeCounter(new Set<Status>(["absage", "angebot"]))).toBeNull();
  });
});

describe("followUpDue", () => {
  it("flags sent applications without movement for 21+ days", () => {
    const a = makeBewerbung({ firma: "A", status: "warte_auf_antwort", verlauf: [{ status: "warte_auf_antwort", am: "2026-11-09T09:00:00.000Z" }] });
    expect(followUpDue(a, now)).toBe(21);
  });
  it("does not flag after 20 days", () => {
    const a = makeBewerbung({ firma: "A", verlauf: [{ status: "abgeschickt", am: "2026-11-10T09:00:00.000Z" }] });
    expect(followUpDue(a, now)).toBeNull();
  });
  it("never flags closed or not-yet-sent applications", () => {
    for (const status of ["noch_nicht_beworben", "unterlagen_fertig", "angebot", "absage", "zurueckgezogen"] as const) {
      const a = makeBewerbung({ firma: "A", status, verlauf: [{ status, am: "2026-01-01T00:00:00.000Z" }] });
      expect(followUpDue(a, now)).toBeNull();
    }
  });
  it("flags exactly one demo entry", () => {
    expect(demo.filter((a) => followUpDue(a, now) !== null).map((a) => a.firma)).toEqual(["Alpenblick Digital AG"]);
  });
});

describe("PRESET_FILTERS", () => {
  it("clears the filter for Alle and maps every other preset back to itself", () => {
    expect(PRESET_FILTERS.gesamt).toEqual([]);
    for (const key of ["laufend", "imGespraech", "absagen"] as const) {
      expect(activeCounter(new Set(PRESET_FILTERS[key]))).toBe(key);
    }
  });
});

describe("customStatuses", () => {
  it("is empty when the filter matches a preset", () => {
    expect(customStatuses(new Set())).toEqual([]);
    expect(customStatuses(new Set(COUNTER_SETS.laufend))).toEqual([]);
  });

  it("lists a custom selection in the canonical status order", () => {
    expect(customStatuses(new Set<Status>(["angebot", "abgeschickt"]))).toEqual(["abgeschickt", "angebot"]);
  });
});

describe("visibleApplications", () => {
  const a = makeBewerbung({ firma: "A", geaendertAm: "2026-11-03T00:00:00.000Z" });
  const b = makeBewerbung({ firma: "B", geaendertAm: "2026-11-02T00:00:00.000Z" });
  const c = makeBewerbung({ firma: "C", geaendertAm: "2026-11-01T00:00:00.000Z", status: "absage" });

  it("sorts by activity when nothing is open", () => {
    expect(visibleApplications([c, b, a], new Set(), null, []).map((x) => x.id)).toEqual(["A", "B", "C"]);
  });

  it("keeps the previous order while a card is open, even if it just became most recent", () => {
    const cTouched = { ...c, geaendertAm: "2026-11-10T00:00:00.000Z" };
    const ids = visibleApplications([a, b, cTouched], new Set(), "C", ["A", "B", "C"]).map((x) => x.id);
    expect(ids).toEqual(["A", "B", "C"]);
  });

  it("re-sorts once the card is closed", () => {
    const cTouched = { ...c, geaendertAm: "2026-11-10T00:00:00.000Z" };
    expect(visibleApplications([a, b, cTouched], new Set(), null, ["A", "B", "C"]).map((x) => x.id)).toEqual(["C", "A", "B"]);
  });

  it("keeps the open card visible when its new status falls outside the filter", () => {
    const filter = new Set<Status>(["abgeschickt"]);
    expect(visibleApplications([a, b, c], filter, "C", ["A", "B", "C"]).map((x) => x.id)).toEqual(["A", "B", "C"]);
    expect(visibleApplications([a, b, c], filter, null, ["A", "B", "C"]).map((x) => x.id)).toEqual(["A", "B"]);
  });

  it("shows newly added entries at the top while pinned", () => {
    const d = makeBewerbung({ firma: "D", geaendertAm: "2026-11-20T00:00:00.000Z" });
    expect(visibleApplications([a, b, d], new Set(), "B", ["A", "B"]).map((x) => x.id)).toEqual(["D", "A", "B"]);
  });
});

describe("groupForKanban", () => {
  it("puts every application in exactly one of five columns", () => {
    const groups = groupForKanban(demo);
    expect(Object.keys(groups)).toEqual(["vorbereitung", "unterwegs", "gespraech", "angebot", "abgeschlossen"]);
    expect(Object.values(groups).flat()).toHaveLength(demo.length);
    expect(groups.abgeschlossen.map((a) => a.status).sort()).toEqual(["absage", "zurueckgezogen"]);
  });
});
