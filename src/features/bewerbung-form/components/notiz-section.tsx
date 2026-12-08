import { useFormContext } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { LIMITS } from "@/shared/data/schema";
import { messages } from "@/shared/i18n";
import type { FormValues } from "../lib/form-values";
import { FormField } from "./form-field";

const m = messages.form;

/** A single field, so its label is the heading; a section title would only repeat it. */
export function NotizSection() {
  const { register } = useFormContext<FormValues>();
  return (
    <FormField name="notiz" label={messages.fields.notiz}>
      {(control) => (
        <Textarea
          {...control}
          {...register("notiz")}
          rows={4}
          maxLength={LIMITS.notiz}
          placeholder={m.placeholders.notiz}
          className="min-h-24"
        />
      )}
    </FormField>
  );
}
