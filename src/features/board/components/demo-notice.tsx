"use client";

import { FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getRepo } from "@/shared/data";
import { Notice } from "@/shared/feedback/notice";
import { undoToast } from "@/shared/feedback/undo-toast";
import { messages } from "@/shared/i18n";
import { focusCard } from "@/features/board/lib/dom";
import { useUi } from "@/features/board/store/ui";

/** While demo entries are on the board: says so and removes them (own entries stay), with undo. */
export function DemoNotice({ ids }: { ids: readonly string[] }) {
  const m = messages.demo;
  const remove = async () => {
    const repo = getRepo();
    const removed = await repo.removeMany(ids).catch(() => null);
    if (!removed) {
      toast.error(m.removeFailed);
      return;
    }
    const { selectedId, select } = useUi.getState();
    if (selectedId && ids.includes(selectedId)) select(null);
    // This notice disappears with the demo entries.
    focusCard(null);
    undoToast(m.removed(removed.length), { undo: () => repo.bulkPut(removed), undone: m.restored });
  };

  return (
    <Notice
      icon={FlaskConical}
      actions={
        <Button variant="outline" size="sm" onClick={remove}>
          {m.entfernen}
        </Button>
      }
    >
      {m.notice}
    </Notice>
  );
}
