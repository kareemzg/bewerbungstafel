"use client";

import { BellRing, ExternalLink, Pencil, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Section } from "@/shared/dialog/section";
import { undoToast } from "@/shared/feedback/undo-toast";
import { StatusSelect } from "@/shared/status/status-select";
import { getRepo } from "@/shared/data";
import type { Bewerbung, Status } from "@/shared/data/schema";
import { followUpDue, lastStatusChange } from "@/features/board/lib/logic";
import { formatDate, formatMoney, formatRelative, messages } from "@/shared/i18n";
import { useUi } from "@/features/board/store/ui";
import { focusCard } from "@/features/board/lib/dom";
import { TagList } from "@/shared/tags/tag";
import { preloadForm } from "@/features/bewerbung-form";
import { openOverlay } from "@/shared/overlay";
import { Timeline } from "./timeline";

function gehaltText(g: NonNullable<Bewerbung["gehalt"]>): string | null {
  const { min, max, waehrung, zeitraum } = g;
  if (min === undefined && max === undefined) return null;
  const range =
    min !== undefined && max !== undefined && min !== max
      ? `${formatMoney(min, waehrung)} – ${formatMoney(max, waehrung)}`
      : formatMoney((min ?? max)!, waehrung);
  return `${range} ${messages.zeitraum[zeitraum]}`;
}

/** Props of the two detail containers: the modal dialog and the docked panel. */
export type DetailProps = { app: Bewerbung | undefined; now: Date };

/** Body of the detail view; the dialog / docked panel provides the title (h2). */
export function CardDetail({ app, now }: { app: Bewerbung; now: Date }) {
  const m = messages;
  const repo = getRepo();
  const followUpDays = followUpDue(app, now);

  const changeStatus = async (status: Status) => {
    if (status === app.status) return;
    const before = app;
    try {
      await repo.setStatus(app.id, status);
    } catch {
      toast.error(m.card.statusFailed);
      return;
    }
    // Undo puts the whole record back, so the history loses the change instead of logging a second one.
    undoToast(m.card.statusChanged(m.status[status]), {
      undo: () => repo.restore(before),
      undone: m.card.statusRestored(m.status[before.status]),
    });
  };

  const remove = async () => {
    const removed = await repo.remove(app.id).catch(() => null);
    if (removed === null) {
      toast.error(m.card.deleteFailed);
      return;
    }
    if (!removed) return;
    useUi.getState().select(null);
    // The card is gone: focus the result count. Inside the dialog, its close handler does that.
    if (!document.querySelector("[role=dialog]")) focusCard(null);
    undoToast(m.card.deleted(removed.firma), {
      undo: () => repo.restore(removed),
      undone: m.card.restored(removed.firma),
    });
  };

  const gehalt = app.gehalt ? gehaltText(app.gehalt) : null;
  const fields: [string, React.ReactNode][] = [
    [m.fields.ort, app.ort || null],
    [m.fields.modus, app.modus ? m.modus[app.modus] : null],
    [m.fields.typ, m.typ[app.typ]],
    [m.fields.gehalt, gehalt],
    [m.fields.datum, app.datum ? <time dateTime={app.datum}>{formatDate(app.datum, now)}</time> : null],
    [m.fields.frist, app.frist ? <time dateTime={app.frist}>{formatDate(app.frist, now)}</time> : null],
    [m.fields.ansprechperson, app.ansprechperson || null],
  ];

  return (
    <div className="flex flex-col gap-5">
      {followUpDays !== null && (
        <p className="flex gap-2 rounded-lg bg-accent px-3 py-2.5 text-sm text-accent-foreground">
          <BellRing aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>
            <strong className="font-semibold">{m.card.followUp}.</strong> {m.card.followUpLong(followUpDays)}
          </span>
        </p>
      )}

      <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
        <StatusSelect value={app.status} onChange={changeStatus} />
        <span className="pb-2 text-xs text-muted-foreground">
          {m.card.statusSince(formatDate(lastStatusChange(app), now))} · {formatRelative(lastStatusChange(app), now)}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {fields
          .filter(([, v]) => v !== null && v !== "")
          .map(([label, value]) => (
            <div key={label} className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-sm break-words">{value}</dd>
            </div>
          ))}
        {app.link && (
          <div className="col-span-full flex min-w-0 flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">{m.fields.link}</dt>
            <dd className="text-sm">
              <a
                href={app.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
              >
                {m.card.linkOpen}
                <ExternalLink aria-hidden className="size-3.5" />
                <span className="sr-only">{m.common.newTab}</span>
              </a>
            </dd>
          </div>
        )}
      </dl>

      {app.stack.length > 0 && (
        <Section title={m.fields.stack}>
          <TagList tags={app.stack} variant="stack" />
        </Section>
      )}

      {app.luecken.length > 0 && (
        <Section title={m.fields.luecken} hint={m.card.lueckenHint}>
          <TagList tags={app.luecken} variant="luecke" />
        </Section>
      )}

      {app.notiz && (
        <Section title={m.fields.notiz}>
          <p className="text-sm whitespace-pre-wrap">{app.notiz}</p>
        </Section>
      )}

      <Section title={m.card.verlauf}>
        <Timeline verlauf={app.verlauf} now={now} />
      </Section>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={remove}
        >
          <Trash2 aria-hidden data-icon="inline-start" />
          {m.card.actions.loeschen}
        </Button>
        <div className="ml-auto flex flex-wrap justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onPointerEnter={preloadForm}
            onFocus={preloadForm}
            onClick={() => openOverlay({ kind: "bearbeiten", id: app.id })}
          >
            <Pencil aria-hidden data-icon="inline-start" />
            {m.card.actions.bearbeiten}
          </Button>
          <Button size="sm" onClick={() => openOverlay({ kind: "vorbereitung", id: app.id })}>
            <Sparkles aria-hidden data-icon="inline-start" />
            {m.card.actions.vorbereitung}
          </Button>
        </div>
      </div>
    </div>
  );
}
