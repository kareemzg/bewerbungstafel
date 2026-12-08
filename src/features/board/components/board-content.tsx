"use client";

import type { ComponentType } from "react";
import { Button } from "@/components/ui/button";
import { messages } from "@/shared/i18n";
import type { BoardData } from "@/features/board/hooks/use-board";
import { useUi, type Ansicht } from "@/features/board/store/ui";
import { ApplicationList } from "./application-list";
import type { CardCollectionProps } from "./application-card";
import { EmptyBoard } from "./empty-board";
import { KanbanBoard } from "./kanban-board";

const VIEWS = { liste: ApplicationList, kanban: KanbanBoard } satisfies Record<
  Ansicht,
  ComponentType<CardCollectionProps>
>;

type BoardContentProps = Omit<CardCollectionProps, "apps"> & {
  data: BoardData | null;
  ansicht: Ansicht;
};

/** The board's main area: loading, empty, nothing matches the filter, or the cards. */
export function BoardContent({ data, ansicht, ...cardProps }: BoardContentProps) {
  const m = messages.board;
  if (!data) {
    return (
      <p className="sr-only" role="status">
        {m.loading}
      </p>
    );
  }
  if (data.total === 0) return <EmptyBoard />;
  if (data.visible.length === 0) return <FilteredEmpty />;

  const View = VIEWS[ansicht];
  return <View apps={data.visible} {...cardProps} />;
}

function FilteredEmpty() {
  const setFilter = useUi((s) => s.setFilter);
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-4 py-10 text-center">
      <p className="text-sm text-muted-foreground">{messages.board.filteredEmpty}</p>
      <Button variant="outline" onClick={() => setFilter([])}>
        {messages.board.resetFilter}
      </Button>
    </div>
  );
}
