"use client";

import { ClipboardList, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { getRepo } from "@/shared/data";
import { buildDemoData } from "@/shared/data/demo";
import { messages } from "@/shared/i18n";
import { openOverlay } from "@/shared/overlay";
import { preloadForm } from "@/features/bewerbung-form";
import { ImportButton } from "@/features/einstellungen";
import { focusCard } from "@/features/board/lib/dom";
import { useUi } from "@/features/board/store/ui";

/** Shown while there are no entries at all: what the tool does, the first entry, or demo data. */
export function EmptyBoard() {
  const m = messages.empty;
  const loadDemo = async () => {
    try {
      await getRepo().bulkPut(buildDemoData());
    } catch {
      toast.error(m.demoFailed);
      return;
    }
    // This button disappears with the empty state: give focus to the result count, which reads out the new total.
    focusCard(null);
    toast.success(m.demoLoaded);
  };
  return (
    <Empty className="mx-auto max-w-2xl border bg-card py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ClipboardList aria-hidden />
        </EmptyMedia>
        <EmptyTitle className="text-lg">
          <h2>{m.title}</h2>
        </EmptyTitle>
        <EmptyDescription>{m.text}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row flex-wrap justify-center">
        <Button
          size="lg"
          onPointerEnter={preloadForm}
          onFocus={preloadForm}
          onClick={() => openOverlay({ kind: "neu" })}
        >
          <Plus aria-hidden data-icon="inline-start" />
          {m.anlegen}
        </Button>
        <Button size="lg" variant="outline" onClick={loadDemo}>
          {m.demo}
        </Button>
        {/* Gone with the empty state once the import lands: focus the result count, as for the demo. */}
        <ImportButton
          size="lg"
          variant="ghost"
          onImported={() => focusCard(null)}
          onUndone={() => useUi.getState().select(null)}
        />
      </EmptyContent>
    </Empty>
  );
}
