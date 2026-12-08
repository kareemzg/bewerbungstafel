// Test-only helpers for the Bewerbung entity. Never import from app code.
import { EXPORT_VERSION, type Bewerbung, type ExportDatei } from "./schema";

const EPOCH = "2026-11-01T00:00:00.000Z";

/** A valid Bewerbung with neutral defaults; override only what the test is about. `id` defaults to `firma`. */
export function makeBewerbung(overrides: Partial<Bewerbung> & { firma: string }): Bewerbung {
  return {
    id: overrides.firma,
    rolle: "",
    ort: "",
    typ: "festanstellung",
    status: "abgeschickt",
    stack: [],
    luecken: [],
    notiz: "",
    ansprechperson: "",
    verlauf: [],
    erstelltAm: EPOCH,
    geaendertAm: EPOCH,
    ...overrides,
  };
}

/** A valid export file holding the given entries. */
export function makeExport(bewerbungen: Bewerbung[]): ExportDatei {
  return { app: "bewerbungstafel", version: EXPORT_VERSION, exportiertAm: EPOCH, bewerbungen };
}
