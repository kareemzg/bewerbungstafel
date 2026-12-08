"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/utils";
import type { VerlaufEintrag } from "@/shared/data/schema";
import { formatDate, formatRelative, messages } from "@/shared/i18n";
import { StatusIcon } from "@/shared/status/status-icon";

/** Status history, newest first. Entries added while the card is open slide in. */
export function Timeline({ verlauf, now }: { verlauf: readonly VerlaufEintrag[]; now: Date }) {
  // Entries present when the card opened don't animate; later ones do.
  const [initial] = useState(() => new Set(verlauf.map((v) => v.am)));
  const items = [...verlauf].reverse();

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{messages.card.verlaufLeer}</p>;
  }

  return (
    <ol className="relative flex flex-col gap-3" role="list">
      {items.map((v, i) => {
        const isNew = !initial.has(v.am);
        return (
          <li
            key={`${v.am}-${v.status}`}
            className={cn("relative flex items-start gap-3", isNew && "animate-in fade-in slide-in-from-top-1 duration-300")}
          >
            {i < items.length - 1 && (
              <span aria-hidden className="absolute top-7 bottom-[-0.75rem] left-[0.6875rem] w-px bg-border" />
            )}
            <StatusIcon status={v.status} size="md" className="relative z-10" />
            <div className="flex min-w-0 flex-col pt-0.5 sm:flex-row sm:items-baseline sm:gap-2">
              <span className="text-sm font-medium">{messages.status[v.status]}</span>
              <span className="text-xs text-muted-foreground">
                <time dateTime={v.am}>{formatDate(v.am, now)}</time> · {formatRelative(v.am, now)}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
