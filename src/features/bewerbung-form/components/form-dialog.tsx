"use client";

import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Bewerbung } from "@/shared/data/schema";
import { CloseButton } from "@/shared/dialog/close-button";
import { responsiveDialog } from "@/shared/dialog/responsive-dialog";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/utils";
import { closeOverlay, overlayHash, restoreOverlay, returnFocus } from "@/shared/overlay";
import type { FormRoute } from "../lib/route";
import { formUebernahme } from "../lib/uebernahme";
import { BewerbungForm, type BewerbungFormProps } from "./bewerbung-form";
import { DiscardDialog } from "./discard-dialog";
import { EditForm } from "./edit-form";
import { TippBox } from "@/shared/feedback/tipp-box";

const m = messages.form;
const TITLE = {
  neu: m.titleNeu,
  uebernehmen: m.titleNeu,
  bearbeiten: m.titleBearbeiten,
} satisfies Record<FormRoute["kind"], string>;

export type FormDialogProps = {
  route: FormRoute | null;
  onSaved: (id: string) => void;
  /** Where focus goes when the control that opened the form is gone. */
  onFocusFallback: () => void;
};

function FormBody({ route, ...props }: { route: FormRoute } & Omit<BewerbungFormProps, "entry">) {
  return route.kind === "bearbeiten" ? <EditForm id={route.id} {...props} /> : <BewerbungForm {...props} />;
}

/**
 * The add/edit modal, driven by the URL hash. Every way out (✕, Abbrechen, Esc, overlay,
 * browser back) asks before discarding changes.
 */
export function FormDialog({ route, onSaved, onFocusFallback }: FormDialogProps) {
  // Keeps the last route so the content stays during the close animation.
  const [shown, setShown] = useState(route);
  if (route !== null && route !== shown) setShown(route);
  const [dirty, setDirty] = useState(false);
  // A job ad handed over by the bookmarklet: its notice replaces the description, so it is read out on open.
  const uebernahme = useMemo(() => (shown?.kind === "uebernehmen" ? formUebernahme(shown.daten) : null), [shown]);
  const [confirming, setConfirming] = useState(false);

  // Browser back with unsaved changes: the hash is already gone, so restore it and ask.
  const leftDirty = route === null && shown !== null && dirty;
  if (leftDirty && !confirming) setConfirming(true);
  useEffect(() => {
    if (leftDirty && shown) restoreOverlay(shown);
  }, [leftDirty, shown]);

  const close = () => {
    setConfirming(false);
    setDirty(false);
    closeOverlay();
  };
  const requestClose = () => (dirty ? setConfirming(true) : close());
  const saved = (record: Bewerbung) => {
    close();
    onSaved(record.id);
  };

  return (
    <Dialog open={route !== null || leftDirty} onOpenChange={(open) => !open && requestClose()}>
      <DialogContent
        showCloseButton={false}
        className={cn(responsiveDialog.content, "sm:max-h-[min(52rem,92dvh)] sm:max-w-2xl")}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          returnFocus(onFocusFallback);
        }}
      >
        {shown && (
          <>
            <div className={responsiveDialog.header}>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <DialogTitle className="font-heading text-lg leading-snug font-semibold">{TITLE[shown.kind]}</DialogTitle>
                {/* A div, so the tip box can sit inside and is read out on open with the rest. */}
                <DialogDescription asChild className="flex flex-col gap-2 text-sm text-muted-foreground">
                  <div>
                    <p>{uebernahme?.hinweis ?? m.description}</p>
                    {uebernahme?.tipp && <TippBox>{uebernahme.tipp}</TippBox>}
                  </div>
                </DialogDescription>
              </div>
              <CloseButton label={m.actions.schliessen} onClick={requestClose} />
            </div>
            <FormBody
              key={overlayHash(shown)}
              route={shown}
              prefill={uebernahme?.prefill}
              stackVorschlaege={uebernahme?.stackVorschlaege}
              onDirtyChange={setDirty}
              onCancel={requestClose}
              onSaved={saved}
            />
          </>
        )}
        <DiscardDialog open={confirming} onKeep={() => setConfirming(false)} onDiscard={close} />
      </DialogContent>
    </Dialog>
  );
}
