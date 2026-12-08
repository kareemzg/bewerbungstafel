import Dexie, { type EntityTable } from "dexie";
import type { Bewerbung } from "./schema";

export class BewerbungsDB extends Dexie {
  bewerbungen!: EntityTable<Bewerbung, "id">;

  constructor(name = "bewerbungstafel") {
    super(name);
    this.version(1).stores({
      bewerbungen: "id, status, geaendertAm",
    });
  }
}

let instance: BewerbungsDB | undefined;

/** Lazily created so nothing touches IndexedDB during static prerendering. */
export function getDB(): BewerbungsDB {
  instance ??= new BewerbungsDB();
  return instance;
}
