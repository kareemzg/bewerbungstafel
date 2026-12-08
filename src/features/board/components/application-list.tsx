"use client";

import { messages } from "@/shared/i18n";
import { useUi } from "@/features/board/store/ui";
import { ApplicationCard, type CardCollectionProps } from "./application-card";

export function ApplicationList({ apps, now, onOpen, modal }: CardCollectionProps) {
  const selectedId = useUi((s) => s.selectedId);
  return (
    <ul role="list" aria-label={messages.board.listLabel} className="flex flex-col gap-2">
      {apps.map((a) => (
        <li key={a.id}>
          <ApplicationCard app={a} selected={selectedId === a.id} onOpen={onOpen} modal={modal} now={now} />
        </li>
      ))}
    </ul>
  );
}
