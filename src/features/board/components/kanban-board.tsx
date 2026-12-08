"use client";

import { useId } from "react";
import { groupForKanban } from "@/features/board/lib/logic";
import { messages } from "@/shared/i18n";
import { KANBAN_GRUPPEN, type KanbanGruppe } from "@/shared/status/meta";
import { useUi } from "@/features/board/store/ui";
import { ApplicationCard, type CardCollectionProps } from "./application-card";

/**
 * Five grouped columns. Moving a card = changing its status in the detail panel,
 * which works by keyboard and touch; drag and drop is a later, optional addition.
 */
export function KanbanBoard({ apps, ...rest }: CardCollectionProps) {
  const groups = groupForKanban(apps);
  return (
    <div className="relative grid grid-cols-[repeat(5,minmax(14rem,1fr))] items-start gap-3 overflow-x-auto pb-4">
      {KANBAN_GRUPPEN.map((g) => (
        <KanbanColumn key={g} gruppe={g} apps={groups[g]} {...rest} />
      ))}
    </div>
  );
}

function KanbanColumn({
  gruppe,
  apps,
  now,
  onOpen,
  modal,
}: CardCollectionProps & { gruppe: KanbanGruppe }) {
  const headingId = useId();
  const selectedId = useUi((s) => s.selectedId);
  return (
    <section aria-labelledby={headingId} className="flex min-w-0 flex-col gap-2 rounded-xl bg-muted/60 p-2">
      <h2 id={headingId} className="flex items-center justify-between px-1.5 pt-1 text-sm font-semibold">
        {messages.kanban[gruppe]}
        <span className="tabular rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground">
          <span aria-hidden>{apps.length}</span>
          <span className="sr-only">{messages.board.kanbanColumnCount(apps.length)}</span>
        </span>
      </h2>
      {apps.length === 0 ? (
        <p className="rounded-lg border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
          {messages.board.kanbanEmpty}
        </p>
      ) : (
        <ul role="list" className="flex flex-col gap-2">
          {apps.map((a) => (
            <li key={a.id}>
              <ApplicationCard app={a} selected={selectedId === a.id} onOpen={onOpen} modal={modal} now={now} compact />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
