"use client";

import { HardDriveDownload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isDemoId } from "@/shared/data/demo";
import { useBewerbungen } from "@/shared/data/use-bewerbungen";
import { Notice } from "@/shared/feedback/notice";
import { messages } from "@/shared/i18n";
import { usePrefs } from "@/shared/preferences/store";
import { useExportBackup } from "../hooks/use-export-backup";
import { pauseEnde, sicherungFaellig } from "../lib/erinnerung";

const m = messages.sicherungHinweis;

type SicherungHinweisProps = {
  now: Date;
  /** The notice disappears after either button: the caller says where focus goes. */
  onDone: () => void;
};

/** Reminds the user on the board to save a backup file when one is due (`sicherungFaellig`). */
export function SicherungHinweis({ now, onDone }: SicherungHinweisProps) {
  const apps = useBewerbungen();
  const erinnerung = usePrefs((s) => s.erinnerung);
  const letzteSicherung = usePrefs((s) => s.letzteSicherung);
  const pausiertBis = usePrefs((s) => s.erinnerungPausiertBis);
  const pausieren = usePrefs((s) => s.erinnerungPausieren);
  const exportBackup = useExportBackup();

  const eintraege = apps?.filter((a) => !isDemoId(a.id)) ?? [];
  const faellig = sicherungFaellig({ eintraege, erinnerung, letzteSicherung, pausiertBis, now });
  if (!faellig) return null;

  const jetzt = async () => {
    if (await exportBackup()) onDone();
  };
  const spaeter = () => {
    pausieren(pauseEnde(now));
    onDone();
  };

  return (
    <Notice
      icon={HardDriveDownload}
      actions={
        <>
          <Button size="sm" onClick={jetzt}>
            {m.jetzt}
          </Button>
          <Button variant="ghost" size="sm" onClick={spaeter}>
            {m.spaeter}
          </Button>
        </>
      }
    >
      {faellig.tageSeit === null ? m.nochNie : m.alt(faellig.tageSeit)}
    </Notice>
  );
}
