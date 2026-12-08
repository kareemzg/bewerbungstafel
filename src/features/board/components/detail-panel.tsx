"use client";

import { MousePointerClick } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "@/shared/lib/utils";
import type { Bewerbung } from "@/shared/data/schema";
import { messages } from "@/shared/i18n";
import { useUi } from "@/features/board/store/ui";
import { DETAIL_ID, focusCard } from "@/features/board/lib/dom";
import { CardDetail, type DetailProps } from "./card-detail";
import { CloseButton } from "@/shared/dialog/close-button";

const TITLE_ID = `${DETAIL_ID}-title`;

/**
 * Large screens: non-modal panel docked beside the list. The board stays usable; picking
 * another card swaps the content. Focus moves to the panel title on open, Esc returns it.
 */
export function DetailPanel({ app, now, className }: DetailProps & { className?: string }) {
  const select = useUi((s) => s.select);
  const appId = app?.id;

  const close = () => {
    if (!appId) return;
    select(null);
    focusCard(appId);
  };

  // Labelled by the entry's title when one is open, otherwise by a generic name.
  const labelling = app ? { id: DETAIL_ID, "aria-labelledby": TITLE_ID } : { "aria-label": messages.detail.title };

  return (
    <aside
      {...labelling}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || e.defaultPrevented) return;
        e.preventDefault();
        close();
      }}
      className={cn(
        "sticky top-[calc(var(--header-h)+0.75rem)] flex h-[calc(100dvh-var(--header-h)-1.75rem)] flex-col overflow-hidden rounded-xl border bg-card shadow-xs",
        className,
      )}
    >
      {app ? <PanelContent app={app} now={now} onClose={close} /> : <PanelPlaceholder />}
    </aside>
  );
}

function PanelContent({ app, now, onClose }: { app: Bewerbung; now: Date; onClose: () => void }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [app.id]);

  return (
    <>
      <div className="flex items-start gap-3 border-b px-5 pt-4 pb-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2
            id={TITLE_ID}
            ref={titleRef}
            tabIndex={-1}
            className="text-lg leading-snug font-semibold break-words outline-none focus-visible:outline-offset-4"
          >
            {app.firma}
          </h2>
          {app.rolle && <p className="text-sm text-muted-foreground">{app.rolle}</p>}
        </div>
        <CloseButton label={messages.detail.close} onClick={onClose} />
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
        <CardDetail key={app.id} app={app} now={now} />
      </div>
    </>
  );
}

function PanelPlaceholder() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <MousePointerClick aria-hidden className="size-6 text-muted-foreground" />
      <p className="text-sm font-medium">{messages.detail.placeholderTitle}</p>
      <p className="max-w-60 text-sm text-muted-foreground">{messages.detail.placeholder}</p>
    </div>
  );
}
