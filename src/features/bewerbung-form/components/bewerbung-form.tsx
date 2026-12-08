"use client";

import { useEffect, useRef, type BaseSyntheticEvent, type KeyboardEvent } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getRepo } from "@/shared/data";
import type { Bewerbung } from "@/shared/data/schema";
import { responsiveDialog } from "@/shared/dialog/responsive-dialog";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/utils";
import { formSchema, toFormValues, type FormOutput, type FormValues } from "../lib/form-values";
import { GehaltSection } from "./gehalt-section";
import { NotizSection } from "./notiz-section";
import { StandSection } from "./stand-section";
import { StelleSection } from "./stelle-section";
import { TagsSection } from "./tags-section";

const m = messages.form;

export type BewerbungFormProps = {
  /** Missing for a new entry. */
  entry?: Bewerbung;
  /** For a new entry: values taken over from a job ad. They count as changes, so closing asks first. */
  prefill?: Partial<FormValues>;
  /** For a new entry: technologies from a job ad, offered under Stack but not filled in. */
  stackVorschlaege?: readonly string[];
  onDirtyChange: (dirty: boolean) => void;
  onCancel: () => void;
  onSaved: (record: Bewerbung) => void;
};

export function BewerbungForm({ entry, prefill, stackVorschlaege, onDirtyChange, onCancel, onSaved }: BewerbungFormProps) {
  const form = useForm<FormValues, unknown, FormOutput>({
    resolver: zodResolver(formSchema),
    defaultValues: toFormValues(entry),
  });
  const { isDirty, isSubmitting } = form.formState;
  // One save per form: the dialog stays on screen for a moment after saving, and a held
  // Ctrl+Enter or a quick second click must not create the entry twice.
  const saving = useRef(false);

  useEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange]);
  useEffect(() => form.setFocus("firma"), [form]);
  // Set after mount instead of as defaults, so the taken-over values are dirty like typed ones.
  useEffect(() => {
    if (!prefill) return;
    for (const key of Object.keys(prefill) as (keyof FormValues)[]) {
      // Each key is set with its own value; TS can't correlate key and value type in this loop.
      form.setValue(key, prefill[key] as never, { shouldDirty: true });
    }
  }, [form, prefill]);

  const save = async (data: FormOutput) => {
    if (saving.current) return;
    saving.current = true;
    try {
      const repo = getRepo();
      const record = entry ? await repo.replace(entry.id, data) : await repo.create(data);
      toast.success((entry ? m.saved : m.created)(record.firma));
      onSaved(record);
    } catch {
      saving.current = false;
      toast.error(m.saveFailed);
    }
  };
  const submit = (e?: BaseSyntheticEvent) => form.handleSubmit(save)(e);

  const saveOnModEnter = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || e.repeat) return;
    e.preventDefault();
    void submit();
  };

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={submit} onKeyDown={saveOnModEnter} className="flex min-h-0 flex-1 flex-col">
        <div className={cn(responsiveDialog.body, "flex flex-col gap-8 pb-6")}>
          <StelleSection />
          <StandSection />
          <GehaltSection />
          <TagsSection stackVorschlaege={stackVorschlaege} />
          <NotizSection />
        </div>
        <div className={responsiveDialog.footer}>
          <Button type="button" variant="outline" onClick={onCancel}>
            {m.actions.abbrechen}
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {entry ? m.actions.speichern : m.actions.anlegen}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
