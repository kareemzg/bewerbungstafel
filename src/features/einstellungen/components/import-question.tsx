"use client";

import { useState } from "react";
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
import type { UseImport } from "../hooks/use-import";

const q = messages.einstellungen.importFrage;

type ImportQuestionProps = Pick<UseImport, "question" | "answer" | "dismiss"> & {
  /** Opened without a Radix trigger, so Radix can't return focus on its own. */
  onCloseFocus: () => void;
};

/** "Merge or replace?" when a backup meets existing entries. Cancel has the initial focus. */
export function ImportQuestion({ question, answer, dismiss, onCloseFocus }: ImportQuestionProps) {
  // Keeps the numbers during the close animation.
  const [shown, setShown] = useState(question);
  if (question !== null && question !== shown) setShown(question);

  return (
    <AlertDialog open={question !== null} onOpenChange={(open) => !open && dismiss()}>
      <AlertDialogContent
        className="sm:max-w-md"
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          onCloseFocus();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{q.title}</AlertDialogTitle>
          {shown && (
            <AlertDialogDescription className="flex flex-col gap-2">
              <span>
                {q.text(shown.inDatei, shown.vorhanden)}
                {shown.gemeinsam > 0 && ` ${q.gemeinsam(shown.gemeinsam)}`}
              </span>
              <span>{q.ersetzenHint}</span>
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{q.abbrechen}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => answer("ersetzen")}>
            {q.ersetzen}
          </AlertDialogAction>
          <AlertDialogAction onClick={() => answer("zusammenfuehren")}>{q.zusammenfuehren}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
