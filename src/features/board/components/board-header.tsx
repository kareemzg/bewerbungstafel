"use client";

import { useRef } from "react";
import { Plus, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Status } from "@/shared/data/schema";
import { messages } from "@/shared/i18n";
import type { CounterKey } from "@/features/board/lib/logic";
import { RESULTS_ID } from "@/features/board/lib/dom";
import { useHeaderHeight } from "@/features/board/hooks/use-header-height";
import type { Ansicht } from "@/features/board/store/ui";
import { preloadForm } from "@/features/bewerbung-form";
import { openOverlay } from "@/shared/overlay";
import { PresetTabs } from "./preset-tabs";
import { StatusFilterChip } from "./status-filter-chip";
import { StatusFilterMenu } from "./status-filter-menu";
import { ViewToggle } from "./view-toggle";

type BoardHeaderProps = {
  counts: Record<CounterKey, number> | null;
  byStatus: Record<Status, number> | null;
  /** "8 Bewerbungen" / "3 von 8 Bewerbungen"; null while loading or empty. */
  resultText: string | null;
  showViewToggle: boolean;
  ansicht: Ansicht;
};

function NewButton() {
  const m = messages.board;
  return (
    <Button
      size="sm"
      onPointerEnter={preloadForm}
      onFocus={preloadForm}
      onClick={() => openOverlay({ kind: "neu" })}
    >
      <Plus aria-hidden data-icon="inline-start" />
      {/* Short on phones; only the visible variant is in the accessible name. */}
      <span className="sm:hidden">{m.neu}</span>
      <span className="hidden sm:inline">{m.neuLong}</span>
    </Button>
  );
}

function SettingsButton() {
  return (
    <Button
      variant="outline"
      size="icon-sm"
      aria-label={messages.einstellungen.open}
      className="shrink-0"
      onClick={() => openOverlay({ kind: "einstellungen" })}
    >
      <Settings aria-hidden />
    </Button>
  );
}

/** Sticky header: title, view switch, preset tabs, status filter and the result count. */
export function BoardHeader({ counts, byStatus, resultText, showViewToggle, ansicht }: BoardHeaderProps) {
  const ref = useRef<HTMLElement>(null);
  useHeaderHeight(ref);

  return (
    <header
      ref={ref}
      className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75"
    >
      <div className="board-container mx-auto flex flex-col gap-3 px-4 pt-3 pb-3">
        <div className="flex min-h-9 items-center justify-between gap-3">
          <h1 className="text-xl font-bold tracking-tight">{messages.app.name}</h1>
          <div className="flex items-center gap-2">
            {showViewToggle && <ViewToggle ansicht={ansicht} />}
            <SettingsButton />
            <NewButton />
          </div>
        </div>

        <PresetTabs counts={counts} />

        <div className="flex min-h-8 flex-wrap items-center gap-2">
          <StatusFilterMenu byStatus={byStatus} />
          <StatusFilterChip />
          <p
            id={RESULTS_ID}
            tabIndex={-1}
            role="status"
            className="ml-auto shrink-0 text-xs whitespace-nowrap text-muted-foreground outline-none"
          >
            {resultText}
          </p>
        </div>
      </div>
    </header>
  );
}
