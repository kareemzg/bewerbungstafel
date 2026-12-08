"use client";

import { X } from "lucide-react";
import { messages } from "@/shared/i18n";
import { customStatuses } from "@/features/board/lib/logic";
import { useUi } from "@/features/board/store/ui";

/** A selection that matches no preset, summarised as one removable chip. Renders nothing otherwise. */
export function StatusFilterChip() {
  const filter = useUi((s) => s.filter);
  const setFilter = useUi((s) => s.setFilter);
  const custom = customStatuses(filter);
  if (custom.length === 0) return null;

  return (
    // Phones: own row under the trigger + count. From `sm`: inline between them.
    <div className="order-last flex w-full min-w-0 sm:order-none sm:w-auto">
      <span className="inline-flex h-7 max-w-full min-w-0 items-center gap-1 rounded-full border border-primary/40 bg-accent pr-0.5 pl-2.5 text-xs font-medium">
        <span className="truncate">{custom.map((s) => messages.status[s]).join(", ")}</span>
        <button
          type="button"
          onClick={() => setFilter([])}
          aria-label={messages.board.filter.remove}
          className="flex size-6 shrink-0 items-center justify-center rounded-full hover:bg-background/70"
        >
          <X aria-hidden className="size-3.5" />
        </button>
      </span>
    </div>
  );
}
