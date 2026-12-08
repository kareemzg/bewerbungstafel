"use client";

import { useRef } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { getRepo } from "@/shared/data";
import { undoToast } from "@/shared/feedback/undo-toast";
import { messages } from "@/shared/i18n";

const m = messages.einstellungen;

type DeleteAllButtonProps = {
  count: number;
  /** After the entries are gone, e.g. to clear a selection that points at nothing. */
  onDeleted: () => void;
  /** This button disables itself at zero entries, so focus needs somewhere else to go. */
  focusAfter: () => void;
};

/** Removes every entry after a confirmation, with undo. Preferences stay. */
export function DeleteAllButton({ count, onDeleted, focusAfter }: DeleteAllButtonProps) {
  const confirmed = useRef(false);

  const deleteAll = async () => {
    confirmed.current = true;
    const repo = getRepo();
    const removed = await repo.clear().catch(() => null);
    if (!removed) {
      toast.error(m.loeschenFailed);
      return;
    }
    onDeleted();
    undoToast(m.geloescht(removed.length), { undo: () => repo.bulkPut(removed), undone: m.wiederhergestellt });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" disabled={count === 0} className="self-start">
          <Trash2 aria-hidden data-icon="inline-start" />
          {m.loeschen}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        onCloseAutoFocus={(e) => {
          if (!confirmed.current) return;
          confirmed.current = false;
          e.preventDefault();
          focusAfter();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{m.loeschenFrage.title(count)}</AlertDialogTitle>
          <AlertDialogDescription>{m.loeschenFrage.text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{m.loeschenFrage.abbrechen}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={deleteAll}>
            {m.loeschenFrage.bestaetigen}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
