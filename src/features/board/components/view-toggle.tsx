"use client";

import { Columns3, List, type LucideIcon } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { messages } from "@/shared/i18n";
import { useUi, type Ansicht } from "@/features/board/store/ui";

const VIEW_ICONS = { liste: List, kanban: Columns3 } satisfies Record<Ansicht, LucideIcon>;
const VIEWS = Object.keys(VIEW_ICONS) as Ansicht[];

/** Liste / Kanban switch; only offered on wide screens. */
export function ViewToggle({ ansicht }: { ansicht: Ansicht }) {
  const setAnsicht = useUi((s) => s.setAnsicht);
  const m = messages.board.view;
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      spacing={0}
      value={ansicht}
      onValueChange={(v) => v && setAnsicht(v as Ansicht)}
      aria-label={m.label}
    >
      {VIEWS.map((view) => {
        const Icon = VIEW_ICONS[view];
        return (
          <ToggleGroupItem key={view} value={view} className="data-[state=on]:bg-accent">
            <Icon aria-hidden data-icon="inline-start" />
            {m[view]}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
}
