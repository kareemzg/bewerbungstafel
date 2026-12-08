"use client";

import { useRef } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBewerbungen } from "@/shared/data/use-bewerbungen";
import { Section } from "@/shared/dialog/section";
import { messages } from "@/shared/i18n";
import { ErinnerungChoice } from "@/shared/preferences/erinnerung-choice";
import { useExportBackup } from "../hooks/use-export-backup";
import { DeleteAllButton } from "./delete-all-button";
import { ImportButton } from "./import-button";

const m = messages.einstellungen;

/** How many entries there are, backup out and in, and deleting everything. */
export function DatenSection({ onEntriesReplaced }: { onEntriesReplaced: () => void }) {
  const count = useBewerbungen()?.length;
  const bestandRef = useRef<HTMLParagraphElement>(null);
  const exportBackup = useExportBackup();

  return (
    <Section title={m.daten} hint={m.datenHint}>
      {/* A line is kept while loading so nothing shifts; also the focus target after deleting everything. */}
      <p ref={bestandRef} tabIndex={-1} className="min-h-5 text-sm font-medium outline-none">
        {count !== undefined && m.bestand(count)}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={!count} onClick={exportBackup}>
          <Download aria-hidden data-icon="inline-start" />
          {m.exportieren}
        </Button>
        <ImportButton
          disabled={count === undefined}
          onImported={(mode) => mode === "ersetzen" && onEntriesReplaced()}
          onUndone={onEntriesReplaced}
        />
      </div>
      <ErinnerungChoice className="mt-2" />
      <div className="mt-2 flex flex-col border-t pt-4">
        <DeleteAllButton
          count={count ?? 0}
          onDeleted={onEntriesReplaced}
          focusAfter={() => bestandRef.current?.focus()}
        />
      </div>
    </Section>
  );
}
