import { Controller } from "react-hook-form";
import { messages } from "@/shared/i18n";
import type { TagVariant } from "@/shared/tags/tag";
import type { FormValues } from "../lib/form-values";
import { FormField } from "./form-field";
import { FormSection } from "./form-section";
import { TagInput } from "./tag-input";

const m = messages.form;

type TagFieldProps = {
  name: "stack" | "luecken";
  label: string;
  hint: string;
  placeholder: string;
  variant: TagVariant;
  suggestions?: readonly string[];
};

function TagField({ name, label, hint, placeholder, variant, suggestions }: TagFieldProps) {
  return (
    <Controller<FormValues, "stack" | "luecken">
      name={name}
      render={({ field }) => (
        <FormField name={name} label={label} hint={hint}>
          {(control) => (
            <TagInput
              {...control}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              variant={variant}
              listLabel={label}
              placeholder={placeholder}
              suggestions={suggestions}
            />
          )}
        </FormField>
      )}
    />
  );
}

/** `stackVorschlaege`: technologies from a job ad, offered under Stack. */
export function TagsSection({ stackVorschlaege }: { stackVorschlaege?: readonly string[] }) {
  return (
    <FormSection title={m.sections.tags}>
      <TagField
        name="stack"
        label={messages.fields.stack}
        hint={m.hints.tags}
        placeholder={m.placeholders.stack}
        variant="stack"
        suggestions={stackVorschlaege}
      />
      <TagField
        name="luecken"
        label={messages.fields.luecken}
        hint={`${messages.card.lueckenHint}. ${m.hints.tags}`}
        placeholder={m.placeholders.luecken}
        variant="luecke"
      />
    </FormSection>
  );
}
