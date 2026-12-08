import type { Speicherschutz } from "./platform";

type StorageManagerLike = Pick<StorageManager, "persisted" | "persist">;

const manager = (): StorageManagerLike | undefined =>
  typeof navigator === "undefined" ? undefined : navigator.storage;

const toSchutz = (granted: boolean): Speicherschutz => (granted ? "dauerhaft" : "nichtZugesagt");

/** Reads the persistence state; any failure counts as "can't say". */
export async function speicherschutz(storage = manager()): Promise<Speicherschutz> {
  if (!storage?.persisted) return "nichtVerfuegbar";
  return storage.persisted().then(toSchutz, () => "nichtVerfuegbar");
}

/**
 * Asks the browser to keep the data. Chrome and Safari decide on their own (often "no" for a site
 * seen for the first time), Firefox asks the user; none of that is an error.
 */
export async function speicherSchuetzen(storage = manager()): Promise<Speicherschutz> {
  if (!storage?.persist) return "nichtVerfuegbar";
  return storage.persist().then(toSchutz, () => "nichtVerfuegbar");
}
