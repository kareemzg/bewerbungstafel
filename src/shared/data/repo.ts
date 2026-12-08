import {
  bewerbungInputSchema,
  bewerbungSchema,
  exportDateiSchema,
  EXPORT_VERSION,
  type Bewerbung,
  type BewerbungInput,
  type ExportDatei,
  type Status,
} from "./schema";
import type { BewerbungsDB } from "./db";

export type Clock = () => Date;
const systemClock: Clock = () => new Date();

const newId = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** "ersetzen" replaces everything; "zusammenfuehren" upserts by id (the file wins on the same id). */
export type ImportMode = "ersetzen" | "zusammenfuehren";

/**
 * All reads and writes to the applications store go through here.
 * Every write is validated by the Zod schema; status changes append to `verlauf`.
 */
export function createRepo(db: BewerbungsDB, clock: Clock = systemClock) {
  const nowIso = () => clock().toISOString();

  /**
   * Writes a new version of the editable fields, computed from the current record. Keeps id,
   * creation time and history; a status change is appended to `verlauf`.
   */
  const write = (id: string, next: (editable: BewerbungInput) => BewerbungInput): Promise<Bewerbung> =>
    db.transaction("rw", db.bewerbungen, async () => {
      const current = await db.bewerbungen.get(id);
      if (!current) throw new Error(`Bewerbung ${id} nicht gefunden`);
      const { id: _id, verlauf, erstelltAm, geaendertAm: _g, ...editable } = current;
      const data = bewerbungInputSchema.parse(next(editable));
      const now = nowIso();
      const record = bewerbungSchema.parse({
        ...data,
        id,
        erstelltAm,
        geaendertAm: now,
        verlauf: data.status !== current.status ? [...verlauf, { status: data.status, am: now }] : verlauf,
      });
      await db.bewerbungen.put(record);
      return record;
    });

  return {
    async list(): Promise<Bewerbung[]> {
      return db.bewerbungen.toArray();
    },

    async get(id: string): Promise<Bewerbung | undefined> {
      return db.bewerbungen.get(id);
    },

    async create(input: BewerbungInput): Promise<Bewerbung> {
      const data = bewerbungInputSchema.parse(input);
      const now = nowIso();
      const record = bewerbungSchema.parse({
        ...data,
        id: newId(),
        verlauf: [{ status: data.status, am: now }],
        erstelltAm: now,
        geaendertAm: now,
      });
      await db.bewerbungen.add(record);
      return record;
    },

    /** Changes only the given fields. */
    async update(id: string, patch: Partial<BewerbungInput>): Promise<Bewerbung> {
      return write(id, (editable) => ({ ...editable, ...patch }));
    },

    /** Replaces all editable fields (the edit form): anything left out is cleared. */
    async replace(id: string, input: BewerbungInput): Promise<Bewerbung> {
      return write(id, () => input);
    },

    async setStatus(id: string, status: Status): Promise<Bewerbung> {
      return this.update(id, { status });
    },

    /** Returns the removed record so the caller can offer undo. */
    async remove(id: string): Promise<Bewerbung | undefined> {
      return db.transaction("rw", db.bewerbungen, async () => {
        const current = await db.bewerbungen.get(id);
        if (current) await db.bewerbungen.delete(id);
        return current;
      });
    },

    /** Removes several entries at once; returns those that existed, for undo via `bulkPut`. */
    async removeMany(ids: readonly string[]): Promise<Bewerbung[]> {
      return db.transaction("rw", db.bewerbungen, async () => {
        const existing = (await db.bewerbungen.bulkGet([...ids])).filter((r): r is Bewerbung => r !== undefined);
        await db.bewerbungen.bulkDelete(existing.map((r) => r.id));
        return existing;
      });
    },

    async restore(record: Bewerbung): Promise<void> {
      await db.bewerbungen.put(bewerbungSchema.parse(record));
    },

    /** Removes everything; returns what was there, for undo via `bulkPut`. */
    async clear(): Promise<Bewerbung[]> {
      return db.transaction("rw", db.bewerbungen, async () => {
        const all = await db.bewerbungen.toArray();
        await db.bewerbungen.clear();
        return all;
      });
    },

    async exportAll(): Promise<ExportDatei> {
      return {
        app: "bewerbungstafel",
        version: EXPORT_VERSION,
        exportiertAm: nowIso(),
        bewerbungen: await db.bewerbungen.toArray(),
      };
    },

    /**
     * Validates the whole file before touching the store.
     * "ersetzen" replaces everything; "zusammenfuehren" upserts by id.
     */
    async importAll(raw: unknown, mode: ImportMode): Promise<number> {
      const file = exportDateiSchema.parse(raw);
      await db.transaction("rw", db.bewerbungen, async () => {
        if (mode === "ersetzen") await db.bewerbungen.clear();
        await db.bewerbungen.bulkPut(file.bewerbungen);
      });
      return file.bewerbungen.length;
    },

    async bulkPut(records: Bewerbung[]): Promise<void> {
      await db.bewerbungen.bulkPut(records.map((r) => bewerbungSchema.parse(r)));
    },
  };
}

export type Repo = ReturnType<typeof createRepo>;
