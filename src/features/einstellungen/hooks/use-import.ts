"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getRepo } from "@/shared/data";
import type { ImportMode } from "@/shared/data/repo";
import type { ExportDatei } from "@/shared/data/schema";
import { undoToast } from "@/shared/feedback/undo-toast";
import { messages } from "@/shared/i18n";
import { getPlatform, type PickedFile } from "@/shared/platform";
import { BACKUP_ACCEPT, mergeSummary, parseBackup, type BackupError, type MergeSummary } from "../lib/backup";

const m = messages.einstellungen;
const ERROR_TEXT: Record<BackupError | "leer", string> = m.importFehler;

type Pending = { file: ExportDatei; summary: MergeSummary };

export type UseImport = {
  /** Opens the file picker; call it straight from a click. */
  start: () => void;
  /** Set while asking whether to merge or replace. */
  question: MergeSummary | null;
  answer: (mode: ImportMode) => void;
  dismiss: () => void;
};

export type ImportCallbacks = {
  /** After a successful write, e.g. to move focus or clear a selection a replace made stale. */
  onImported?: (mode: ImportMode) => void;
  /** After the import was undone: entries it brought in are gone again, so a selection may be stale. */
  onUndone?: () => void;
};

/** Import a backup: pick, check, ask "merge or replace" when there is data already, write, offer undo. */
export function useImport({ onImported, onUndone }: ImportCallbacks = {}): UseImport {
  const [pending, setPending] = useState<Pending | null>(null);

  const write = async (file: ExportDatei, mode: ImportMode) => {
    const repo = getRepo();
    let before: ExportDatei;
    try {
      before = await repo.exportAll();
      await repo.importAll(file, mode);
    } catch {
      toast.error(m.importFailed);
      return;
    }
    onImported?.(mode);
    undoToast(m.importiert(file.bewerbungen.length), {
      // The state before is restored as a whole, so whatever happened since the import goes too.
      undo: async () => {
        await repo.importAll(before, "ersetzen");
        onUndone?.();
      },
      undone: m.importUndone,
    });
  };

  const receive = async (picked: PickedFile | null) => {
    if (!picked) return;
    const parsed = parseBackup(picked.text);
    if (!parsed.ok) return void toast.error(ERROR_TEXT[parsed.error]);
    if (parsed.file.bewerbungen.length === 0) return void toast.error(ERROR_TEXT.leer);
    const existing = await getRepo().list();
    if (existing.length === 0) return write(parsed.file, "zusammenfuehren");
    setPending({ file: parsed.file, summary: mergeSummary(parsed.file, existing.map((b) => b.id)) });
  };

  return {
    start: () => {
      // No state is set before the pick: a cancel isn't reported by every browser.
      getPlatform()
        .openFile(BACKUP_ACCEPT)
        .then(receive)
        .catch(() => toast.error(m.importFailed));
    },
    question: pending?.summary ?? null,
    answer: (mode) => {
      if (!pending) return;
      setPending(null);
      void write(pending.file, mode);
    },
    dismiss: () => setPending(null),
  };
}
