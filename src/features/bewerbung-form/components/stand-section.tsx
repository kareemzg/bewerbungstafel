import { Controller } from "react-hook-form";
import { LIMITS } from "@/shared/data/schema";
import { messages } from "@/shared/i18n";
import { StatusSelect } from "@/shared/status/status-select";
import type { FormValues } from "../lib/form-values";
import { FieldRow, FormSection } from "./form-section";
import { TextField } from "./text-field";

const m = messages.form;

export function StandSection() {
  return (
    <FormSection title={m.sections.stand}>
      <Controller<FormValues, "status">
        name="status"
        render={({ field }) => (
          <StatusSelect
            value={field.value}
            onChange={field.onChange}
            label={messages.fields.status}
            labelClassName="text-sm text-foreground"
            className="self-start"
          />
        )}
      />
      <FieldRow>
        <TextField name="datum" type="date" label={messages.fields.datum} />
        <TextField name="frist" type="date" label={messages.fields.frist} />
      </FieldRow>
      <TextField
        name="ansprechperson"
        label={messages.fields.ansprechperson}
        placeholder={m.placeholders.ansprechperson}
        autoComplete="off"
        maxLength={LIMITS.ansprechperson}
      />
    </FormSection>
  );
}
