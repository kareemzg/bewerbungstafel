import { useCallback } from "react";
import { toast } from "sonner";
import { getRepo } from "@/shared/data";
import { messages } from "@/shared/i18n";
import { getPlatform } from "@/shared/platform";
import { usePrefs } from "@/shared/preferences/store";
import { BACKUP_MIME, backupFileName, serializeBackup } from "../lib/backup";

const m = messages.einstellungen;
const systemNow = () => new Date();

/**
 * Saves every entry as a backup file and remembers when, for the backup reminder. Confirms in a
 * toast; resolves whether a file was saved. Used by Settings and by the reminder on the board.
 */
export function useExportBackup(now: () => Date = systemNow) {
  const sicherungErstellt = usePrefs((s) => s.sicherungErstellt);
  return useCallback(async (): Promise<boolean> => {
    try {
      const at = now();
      const file = await getRepo().exportAll();
      const saved = await getPlatform().saveFile({
        name: backupFileName(at),
        contents: serializeBackup(file),
        mime: BACKUP_MIME,
      });
      if (!saved) return false;
      sicherungErstellt(at);
      toast.success(m.exportiert(file.bewerbungen.length));
      return true;
    } catch {
      toast.error(m.exportFailed);
      return false;
    }
  }, [now, sicherungErstellt]);
}
