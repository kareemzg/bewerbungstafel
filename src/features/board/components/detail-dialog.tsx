"use client";

import { useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/shared/lib/utils";
import { CloseButton } from "@/shared/dialog/close-button";
import { responsiveDialog } from "@/shared/dialog/responsive-dialog";
import { messages } from "@/shared/i18n";
import { useUi } from "@/features/board/store/ui";
import { DETAIL_ID, focusCard } from "@/features/board/lib/dom";
import { CardDetail, type DetailProps } from "./card-detail";

/** Small screens: modal dialog, full-screen on phones, centred from `sm`. Radix traps focus. */
export function DetailDialog({ app, now }: DetailProps) {
  const select = useUi((s) => s.select);
  // Remember which card opened the dialog: taps (e.g. iOS Safari) don't focus buttons, so
  // Radix' default "restore previous focus" can't be relied on.
  const lastId = useRef<string | null>(null);
  useEffect(() => {
    if (app) lastId.current = app.id;
  }, [app]);

  return (
    <Dialog open={app !== undefined} onOpenChange={(open) => !open && select(null)}>
      <DialogContent
        id={DETAIL_ID}
        showCloseButton={false}
        className={responsiveDialog.content}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          focusCard(lastId.current);
        }}
      >
        {app && (
          <>
            <div className={responsiveDialog.header}>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <DialogTitle className="font-heading text-lg leading-snug font-semibold break-words">{app.firma}</DialogTitle>
                <DialogDescription className={cn("text-sm text-muted-foreground", !app.rolle && "sr-only")}>
                  {app.rolle || messages.detail.title}
                </DialogDescription>
              </div>
              <CloseButton label={messages.detail.close} onClick={() => select(null)} />
            </div>
            <div className={cn(responsiveDialog.body, responsiveDialog.safeBottom)}>
              <CardDetail key={app.id} app={app} now={now} />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
