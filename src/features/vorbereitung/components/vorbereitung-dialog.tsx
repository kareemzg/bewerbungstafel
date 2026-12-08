"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useEntrySnapshot } from "@/shared/data/use-entry-snapshot";
import { CloseButton } from "@/shared/dialog/close-button";
import { responsiveDialog } from "@/shared/dialog/responsive-dialog";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/utils";
import { closeOverlay, returnFocus } from "@/shared/overlay";
import type { VorbereitungRoute } from "../lib/route";
import { PromptPanel } from "./prompt-panel";

const m = messages.vorbereitung;

export type VorbereitungDialogProps = {
  route: VorbereitungRoute | null;
  /** Where focus goes when the control that opened the dialog is gone. */
  onFocusFallback: () => void;
};

/** Loads the entry once; a stale or unknown id closes with a notice. */
function PromptView({ id }: { id: string }) {
  const snapshot = useEntrySnapshot(id);
  // An effect event, so a re-render can't show the notice twice.
  const closeMissing = useEffectEvent(() => {
    toast.error(messages.common.entryNotFound);
    closeOverlay();
  });

  useEffect(() => {
    if (snapshot.state === "missing") closeMissing();
  }, [snapshot.state]);

  const entry = snapshot.state === "ready" ? snapshot.entry : null;
  return (
    <>
      <div className={responsiveDialog.header}>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <DialogTitle className="font-heading text-lg leading-snug font-semibold">{m.title}</DialogTitle>
          <DialogDescription className="truncate text-sm text-muted-foreground">
            {entry ? [entry.firma, entry.rolle].filter(Boolean).join(" · ") : m.loading}
          </DialogDescription>
        </div>
        <CloseButton label={m.close} onClick={closeOverlay} />
      </div>
      {entry && <PromptPanel entry={entry} onClose={closeOverlay} />}
    </>
  );
}

/** The "Vorbereitung starten" modal, driven by the URL hash (`#vorbereitung/<id>`). */
export function VorbereitungDialog({ route, onFocusFallback }: VorbereitungDialogProps) {
  // Keeps the last route so the content stays during the close animation.
  const [shown, setShown] = useState(route);
  if (route !== null && route !== shown) setShown(route);

  return (
    <Dialog open={route !== null} onOpenChange={(open) => !open && closeOverlay()}>
      <DialogContent
        showCloseButton={false}
        className={cn(responsiveDialog.content, "sm:max-h-[min(52rem,92dvh)] sm:max-w-2xl")}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          returnFocus(onFocusFallback);
        }}
      >
        {shown && <PromptView key={shown.id} id={shown.id} />}
      </DialogContent>
    </Dialog>
  );
}
