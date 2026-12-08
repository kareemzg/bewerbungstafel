"use client";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CloseButton } from "@/shared/dialog/close-button";
import { responsiveDialog } from "@/shared/dialog/responsive-dialog";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/utils";
import { closeOverlay, returnFocus } from "@/shared/overlay";
import { BookmarkletSection } from "@/features/stellenanzeige";
import type { SettingsRoute } from "../lib/route";
import { DarstellungSection } from "./darstellung-section";
import { DatenSection } from "./daten-section";
import { HilfeSection } from "./hilfe-section";
import { KuerzelSection } from "./kuerzel-section";

const m = messages.einstellungen;

export type SettingsDialogProps = {
  route: SettingsRoute | null;
  /** Where focus goes when the control that opened the dialog is gone. */
  onFocusFallback: () => void;
  /** After a replace-import or deleting everything: a selected entry may no longer exist. */
  onEntriesReplaced: () => void;
};

/** The settings modal, driven by the URL hash (`#einstellungen`). */
export function SettingsDialog({ route, onFocusFallback, onEntriesReplaced }: SettingsDialogProps) {
  return (
    <Dialog open={route !== null} onOpenChange={(open) => !open && closeOverlay()}>
      <DialogContent
        showCloseButton={false}
        className={responsiveDialog.content}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          returnFocus(onFocusFallback);
        }}
      >
        <div className={responsiveDialog.header}>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <DialogTitle className="font-heading text-lg leading-snug font-semibold">{m.title}</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">{m.description}</DialogDescription>
          </div>
          <CloseButton label={m.close} onClick={closeOverlay} />
        </div>
        <div className={cn(responsiveDialog.body, responsiveDialog.safeBottom, "flex flex-col gap-7")}>
          <DarstellungSection />
          <DatenSection onEntriesReplaced={onEntriesReplaced} />
          <BookmarkletSection />
          <KuerzelSection />
          <HilfeSection />
        </div>
      </DialogContent>
    </Dialog>
  );
}
