"use client";

import { useEffect } from "react";
import { cn } from "@/shared/lib/utils";
import { useNow } from "@/shared/hooks/use-now";
import { messages } from "@/shared/i18n";
import { focusCard, RESULTS_ID } from "@/features/board/lib/dom";
import { useUi } from "@/features/board/store/ui";
import { LazyFormDialog, toFormRoute } from "@/features/bewerbung-form";
import { toVorbereitungRoute, VorbereitungDialog } from "@/features/vorbereitung";
import { SettingsDialog, SicherungHinweis, toSettingsRoute } from "@/features/einstellungen";
import { openOverlay, useOverlayRoute } from "@/shared/overlay";
import { usePrefs } from "@/shared/preferences/store";
import { useBoard } from "@/features/board/hooks/use-board";
import { useNewShortcut } from "@/features/board/hooks/use-new-shortcut";
import { BoardContent } from "./board-content";
import { BoardHeader } from "./board-header";
import { DemoNotice } from "./demo-notice";
import { DetailDialog } from "./detail-dialog";
import { DetailPanel } from "./detail-panel";

const focusSelected = () => focusCard(useUi.getState().selectedId);
const openNew = () => openOverlay({ kind: "neu" });
const clearSelection = () => useUi.getState().select(null);
const focusResults = () => focusCard(null);

/** Board screen layout: header, cards, and the detail as a docked panel (wide) or a dialog. */
export function Board() {
  const m = messages.board;
  const now = useNow();
  const { derived, selected, ansicht, isWide, hasData, showPanel, onOpen } = useBoard();
  const select = useUi((s) => s.select);
  const overlay = useOverlayRoute();
  useNewShortcut(openNew);
  // Someone with entries has found their way in: never send them to onboarding.
  useEffect(() => {
    if (hasData) usePrefs.getState().markOnboardingGesehen();
  }, [hasData]);

  return (
    <>
      <a
        href={`#${RESULTS_ID}`}
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {m.skipToList}
      </a>
      <BoardHeader
        counts={derived?.counts ?? null}
        byStatus={derived?.byStatus ?? null}
        resultText={hasData && derived ? m.resultCount(derived.visible.length, derived.total) : null}
        showViewToggle={isWide}
        ansicht={ansicht}
      />
      <main
        className={cn(
          "board-container mx-auto px-4 pt-4",
          // With the docked panel, the bottom room (toasts) lives on the content column so the
          // grid row is never just the panel's height; otherwise sticky has no room and the
          // panel would scroll under the header.
          showPanel ? "grid grid-cols-[minmax(0,1fr)_minmax(28rem,45%)] items-start gap-6 pb-3" : "pb-24",
        )}
      >
        <div className={cn("min-w-0", showPanel && "pb-21")}>
          <SicherungHinweis now={now} onDone={focusResults} />
          {derived && derived.demoIds.length > 0 && <DemoNotice ids={derived.demoIds} />}
          <BoardContent data={derived} ansicht={ansicht} now={now} onOpen={onOpen} modal={!isWide} />
        </div>
        {showPanel && (
          // Stretches to the full row so the divider runs the whole height and the sticky
          // panel has room to stick.
          <div className="self-stretch border-l pl-6">
            <DetailPanel app={selected} now={now} />
          </div>
        )}
      </main>
      {/* One modal at a time: the detail steps aside while an overlay is open and returns after. */}
      {!isWide && <DetailDialog app={overlay ? undefined : selected} now={now} />}
      <LazyFormDialog route={toFormRoute(overlay)} onSaved={select} onFocusFallback={focusSelected} />
      <VorbereitungDialog route={toVorbereitungRoute(overlay)} onFocusFallback={focusSelected} />
      <SettingsDialog
        route={toSettingsRoute(overlay)}
        onFocusFallback={() => focusCard(null)}
        onEntriesReplaced={clearSelection}
      />
    </>
  );
}
