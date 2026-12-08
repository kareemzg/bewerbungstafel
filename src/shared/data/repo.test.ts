import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { BewerbungsDB } from "./db";
import { createRepo, type Repo } from "./repo";
import { buildDemoData } from "./demo";

let db: BewerbungsDB;
let repo: Repo;
let now: Date;

beforeEach(async () => {
  db = new BewerbungsDB(`test-${Math.random()}`);
  now = new Date("2026-11-01T10:00:00.000Z");
  repo = createRepo(db, () => now);
});

afterEach(async () => {
  await db.delete();
});

describe("repo", () => {
  it("creates a record with id, timestamps and an initial verlauf entry", async () => {
    const created = await repo.create({ firma: "Nordlicht" });
    expect(created.id).toBeTruthy();
    expect(created.erstelltAm).toBe(now.toISOString());
    expect(created.verlauf).toEqual([{ status: "noch_nicht_beworben", am: now.toISOString() }]);
    expect(await repo.list()).toHaveLength(1);
  });

  it("refuses invalid input without writing", async () => {
    await expect(repo.create({ firma: "" })).rejects.toThrow();
    expect(await repo.list()).toHaveLength(0);
  });

  it("appends to verlauf only when the status changes", async () => {
    const created = await repo.create({ firma: "A" });
    now = new Date("2026-11-05T10:00:00.000Z");
    await repo.update(created.id, { notiz: "Hallo" });
    let current = await repo.get(created.id);
    expect(current?.verlauf).toHaveLength(1);
    expect(current?.geaendertAm).toBe(now.toISOString());

    now = new Date("2026-11-06T10:00:00.000Z");
    await repo.setStatus(created.id, "abgeschickt");
    current = await repo.get(created.id);
    expect(current?.status).toBe("abgeschickt");
    expect(current?.verlauf.map((v) => v.status)).toEqual(["noch_nicht_beworben", "abgeschickt"]);
    expect(current?.erstelltAm).toBe("2026-11-01T10:00:00.000Z");
  });

  it("replace clears optional fields that the new input leaves out", async () => {
    const created = await repo.create({
      firma: "Nordlicht",
      modus: "hybrid",
      link: "https://example.com/job",
      datum: "2026-10-01",
      frist: "2026-12-01",
      gehalt: { min: 60000, max: 70000 },
      stack: ["React"],
    });
    const replaced = await repo.replace(created.id, { firma: "Nordlicht", rolle: "Frontend" });
    for (const key of ["modus", "link", "datum", "frist", "gehalt"] as const) {
      expect(replaced[key]).toBeUndefined();
    }
    expect(replaced.stack).toEqual([]);
    expect(replaced.rolle).toBe("Frontend");
    expect(await repo.get(created.id)).toEqual(replaced);
  });

  it("replace keeps id, creation time and history, and logs a status change", async () => {
    const created = await repo.create({ firma: "Nordlicht" });
    now = new Date("2026-11-05T10:00:00.000Z");
    const replaced = await repo.replace(created.id, { firma: "Nordlicht AG", status: "abgeschickt" });
    expect(replaced.id).toBe(created.id);
    expect(replaced.erstelltAm).toBe(created.erstelltAm);
    expect(replaced.geaendertAm).toBe(now.toISOString());
    expect(replaced.verlauf.map((v) => v.status)).toEqual(["noch_nicht_beworben", "abgeschickt"]);
  });

  it("replace refuses an unknown id", async () => {
    await expect(repo.replace("nope", { firma: "X" })).rejects.toThrow();
  });

  it("removes and restores (undo)", async () => {
    const created = await repo.create({ firma: "A" });
    const removed = await repo.remove(created.id);
    expect(await repo.list()).toHaveLength(0);
    await repo.restore(removed!);
    expect(await repo.get(created.id)).toEqual(created);
  });

  it("removes several entries at once, returning only those that existed", async () => {
    const a = await repo.create({ firma: "A" });
    const b = await repo.create({ firma: "B" });
    const c = await repo.create({ firma: "C" });
    const removed = await repo.removeMany([a.id, b.id, "unbekannt"]);
    expect(removed.map((r) => r.firma).sort()).toEqual(["A", "B"]);
    expect((await repo.list()).map((r) => r.id)).toEqual([c.id]);
    await repo.bulkPut(removed);
    expect(await repo.list()).toHaveLength(3);
  });

  it("clears everything and hands back what was removed", async () => {
    await repo.bulkPut(buildDemoData(now));
    const removed = await repo.clear();
    expect(removed).toHaveLength(8);
    expect(await repo.list()).toEqual([]);
    await repo.bulkPut(removed);
    expect(await repo.list()).toHaveLength(8);
  });

  it("round-trips export and import (replace)", async () => {
    await repo.bulkPut(buildDemoData(now));
    const file = JSON.parse(JSON.stringify(await repo.exportAll()));
    await repo.clear();
    await repo.create({ firma: "Wird ersetzt" });
    const count = await repo.importAll(file, "ersetzen");
    expect(count).toBe(8);
    const all = await repo.list();
    expect(all).toHaveLength(8);
    expect(all.some((a) => a.firma === "Wird ersetzt")).toBe(false);
  });

  it("merges on import without dropping existing entries", async () => {
    await repo.create({ firma: "Bleibt" });
    const file = { app: "bewerbungstafel", version: 1, exportiertAm: now.toISOString(), bewerbungen: buildDemoData(now) };
    await repo.importAll(file, "zusammenfuehren");
    expect(await repo.list()).toHaveLength(9);
  });

  it("rejects a broken import file and leaves data untouched", async () => {
    await repo.create({ firma: "Bleibt" });
    await expect(repo.importAll({ app: "bewerbungstafel", version: 1, bewerbungen: [{}] }, "ersetzen")).rejects.toThrow();
    expect(await repo.list()).toHaveLength(1);
  });
});
