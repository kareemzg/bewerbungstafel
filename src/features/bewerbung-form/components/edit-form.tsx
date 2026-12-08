"use client";

import { useEffect, useEffectEvent } from "react";
import { toast } from "sonner";
import { responsiveDialog } from "@/shared/dialog/responsive-dialog";
import { messages } from "@/shared/i18n";
import { useEntrySnapshot } from "@/shared/data/use-entry-snapshot";
import { BewerbungForm, type BewerbungFormProps } from "./bewerbung-form";

/** Loads the entry once, then shows the form. A stale or unknown id closes with a notice. */
export function EditForm({ id, ...props }: { id: string } & Omit<BewerbungFormProps, "entry">) {
  const snapshot = useEntrySnapshot(id);
  // An effect event, so a new `onCancel` from the parent can't run the notice twice.
  const closeMissing = useEffectEvent(() => {
    toast.error(messages.common.entryNotFound);
    props.onCancel();
  });

  useEffect(() => {
    if (snapshot.state === "missing") closeMissing();
  }, [snapshot.state]);

  if (snapshot.state === "ready") return <BewerbungForm entry={snapshot.entry} {...props} />;
  return (
    <div className={responsiveDialog.body}>
      <p role="status" className="sr-only">
        {messages.form.loading}
      </p>
    </div>
  );
}
