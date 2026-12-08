"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/shared/lib/utils";
import { messages } from "@/shared/i18n";
import { activeCounter, PRESET_FILTERS, type CounterKey } from "@/features/board/lib/logic";
import { useUi } from "@/features/board/store/ui";

const PRESETS = Object.keys(PRESET_FILTERS) as CounterKey[];

/** Overview counts that double as quick filters, in one segmented control. */
export function PresetTabs({ counts }: { counts: Record<CounterKey, number> | null }) {
  const filter = useUi((s) => s.filter);
  const setFilter = useUi((s) => s.setFilter);
  const m = messages.board.counters;
  return (
    <ToggleGroup
      type="single"
      spacing={0}
      value={activeCounter(filter) ?? ""}
      onValueChange={(v) => v && setFilter(PRESET_FILTERS[v as CounterKey])}
      aria-label={m.label}
      className="grid w-full max-w-2xl grid-cols-[1fr_1fr_1.3fr_1fr] gap-1 rounded-xl bg-muted p-1"
    >
      {PRESETS.map((key) => (
        <ToggleGroupItem
          key={key}
          value={key}
          className={cn(
            "flex h-auto min-h-13 min-w-0 flex-col items-start justify-center gap-0.5 rounded-lg px-2 py-1.5 text-left sm:px-3",
            "text-muted-foreground hover:bg-background/60 hover:text-foreground",
            "data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-sm",
          )}
        >
          <span className="tabular font-heading text-lg leading-none font-semibold sm:text-xl">
            {counts?.[key] ?? "–"}
          </span>
          <span className="w-full truncate text-[0.6875rem] leading-tight font-medium sm:text-xs">{m[key]}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
