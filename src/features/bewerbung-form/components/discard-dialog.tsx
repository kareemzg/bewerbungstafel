"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { messages } from "@/shared/i18n";

type DiscardDialogProps = { open: boolean; onKeep: () => void; onDiscard: () => void };

/** Asks before unsaved input is thrown away. "Weiter bearbeiten" is the default (focused, Esc). */
export function DiscardDialog({ open, onKeep, onDiscard }: DiscardDialogProps) {
  const m = messages.form.discard;
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onKeep()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{m.title}</AlertDialogTitle>
          <AlertDialogDescription>{m.text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{m.keep}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onDiscard}>
            {m.discard}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
