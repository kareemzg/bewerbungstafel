import { EXPORT_VERSION, exportDateiSchema, type ExportDatei } from "@/shared/data/schema";
import { toLocalIsoDate } from "@/shared/lib/date";

export const BACKUP_MIME = "application/json";
/** For the file picker: the extension and the type, since some systems only report one of them. */
export const BACKUP_ACCEPT = `.json,${BACKUP_MIME}`;

/** `bewerbungstafel-2026-12-03.json`, in local time, so it sorts by date in a folder. */
export function backupFileName(now: Date): string {
  return `bewerbungstafel-${toLocalIsoDate(now)}.json`;
}

export function serializeBackup(file: ExportDatei): string {
  return `${JSON.stringify(file, null, 2)}\n`;
}

/** Why a file can't be imported; each has its own message. */
export const BACKUP_ERRORS = ["keinJson", "fremd", "neuer", "defekt"] as const;
export type BackupError = (typeof BACKUP_ERRORS)[number];

export type ParsedBackup = { ok: true; file: ExportDatei } | { ok: false; error: BackupError };

function readJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Checks a picked file from the outside in, so the message says what is actually wrong. */
export function parseBackup(text: string): ParsedBackup {
  const raw = readJson(text);
  if (raw === undefined) return { ok: false, error: "keinJson" };
  if (!isRecord(raw) || raw.app !== "bewerbungstafel") return { ok: false, error: "fremd" };
  if (typeof raw.version === "number" && raw.version > EXPORT_VERSION) return { ok: false, error: "neuer" };
  const parsed = exportDateiSchema.safeParse(raw);
  return parsed.success ? { ok: true, file: parsed.data } : { ok: false, error: "defekt" };
}

export type MergeSummary = { inDatei: number; vorhanden: number; gemeinsam: number };

/** Counts for the "merge or replace" question: entries in both are taken from the file when merging. */
export function mergeSummary(file: ExportDatei, existingIds: readonly string[]): MergeSummary {
  const fileIds = new Set(file.bewerbungen.map((b) => b.id));
  return {
    inDatei: fileIds.size,
    vorhanden: existingIds.length,
    gemeinsam: existingIds.filter((id) => fileIds.has(id)).length,
  };
}
