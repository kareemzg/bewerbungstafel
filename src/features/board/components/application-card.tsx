"use client";

import { BellRing, ChevronRight } from "lucide-react";
import { memo, useId } from "react";
import { StatusBadge } from "@/shared/status/status-badge";
import { cn } from "@/shared/lib/utils";
import type { Bewerbung } from "@/shared/data/schema";
import { followUpDue } from "@/features/board/lib/logic";
import { formatRelative, messages } from "@/shared/i18n";
import { DETAIL_ID } from "@/features/board/lib/dom";

type ApplicationCardProps = {
  app: Bewerbung;
  selected: boolean;
  onOpen: (id: string) => void;
  /** Detail opens as a modal dialog (small screens) vs. a docked panel (large screens). */
  modal: boolean;
  /** Kanban columns are narrow: meta stacks, names wrap. */
  compact?: boolean;
  now: Date;
};

/** Props shared by the views that render a set of cards (list, Kanban). */
export type CardCollectionProps = { apps: readonly Bewerbung[] } & Pick<ApplicationCardProps, "now" | "onOpen" | "modal">;

/** Summary card. Activating it opens the detail; aria-expanded mirrors whether its detail is shown. */
export const ApplicationCard = memo(function ApplicationCard({
  app,
  selected,
  onOpen,
  modal,
  compact,
  now,
}: ApplicationCardProps) {
  const m = messages;
  // List: cards are h2 under the page h1. Kanban: h3 under the column h2.
  const Heading = compact ? "h3" : "h2";
  const baseId = useId();
  const firmaId = `${baseId}-firma`;
  const rolleId = `${baseId}-rolle`;
  const metaId = `${baseId}-meta`;
  const followUp = followUpDue(app, now);
  const meta = [app.ort, app.modus && m.modus[app.modus]].filter(Boolean).join(" · ");

  return (
    <Heading className="font-sans tracking-normal">
      <button
        type="button"
        data-card-id={app.id}
        aria-expanded={selected}
        aria-controls={selected ? DETAIL_ID : undefined}
        aria-haspopup={modal ? "dialog" : undefined}
        aria-labelledby={app.rolle ? `${firmaId} ${rolleId}` : firmaId}
        aria-describedby={metaId}
        onClick={() => onOpen(app.id)}
        className={cn(
          "group/card flex w-full items-start gap-3 rounded-xl border bg-card p-3.5 text-left text-card-foreground shadow-xs sm:p-4",
          "transition-[border-color,box-shadow,background-color] duration-(--dur-base) hover:border-input/60 hover:shadow-sm",
          "scroll-mt-[calc(var(--header-h)+0.5rem)] focus-visible:outline-offset-2",
          selected && "border-primary/60 bg-accent/40 shadow-sm ring-1 ring-primary/30",
        )}
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            id={firmaId}
            className={cn("text-base leading-snug font-semibold", compact ? "line-clamp-2 break-words" : "truncate")}
          >
            {app.firma}
            {app.rolle && <span className="sr-only">,</span>}
          </span>
          {app.rolle && (
            <span id={rolleId} className={cn("text-sm text-muted-foreground", compact ? "line-clamp-2" : "truncate")}>
              {app.rolle}
              <span className="sr-only">. </span>
            </span>
          )}
          <span
            id={metaId}
            className={cn("mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5", compact && "flex-col items-start")}
          >
            <StatusBadge status={app.status} />
            <span className="sr-only">. </span>
            <span className="text-xs text-muted-foreground">
              {meta && <>{meta} · </>}
              <span className="sr-only">{m.relative.letzteAktivitaet}: </span>
              {formatRelative(app.geaendertAm, now)}
            </span>
            {followUp !== null && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                <span className="sr-only">. </span>
                <BellRing aria-hidden className="size-3.5" />
                {m.card.followUp}
              </span>
            )}
          </span>
        </span>
        <ChevronRight
          aria-hidden
          className={cn(
            "mt-0.5 size-5 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) group-hover/card:translate-x-0.5",
            selected && "text-primary",
          )}
        />
      </button>
    </Heading>
  );
});
