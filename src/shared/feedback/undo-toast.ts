import { toast } from "sonner";
import { messages } from "@/shared/i18n";

type UndoOptions = {
  /** Puts things back; rejects if that fails. */
  undo: () => Promise<unknown>;
  /** Confirmation once the undo went through. */
  undone: string;
};

/**
 * Success toast for a change that can be taken back: an undo button, then a confirmation
 * (or an error if the undo fails). Sonner announces toasts to screen readers.
 */
export function undoToast(message: string, { undo, undone }: UndoOptions): void {
  toast.success(message, {
    action: {
      label: messages.common.undo,
      onClick: () => {
        undo().then(
          () => toast.success(undone),
          () => toast.error(messages.common.undoFailed),
        );
      },
    },
  });
}
