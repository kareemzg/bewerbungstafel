import { LIMITS, MODI, TYPEN } from "@/shared/data/schema";
import { messages } from "@/shared/i18n";
import { toOptions } from "@/shared/choice/choice-group";
import { ChoiceField } from "./choice-field";
import { FieldRow, FormSection } from "./form-section";
import { TextField } from "./text-field";

const m = messages.form;
const MODUS_OPTIONS = toOptions(MODI, messages.modus);
const TYP_OPTIONS = toOptions(TYPEN, messages.typ);

export function StelleSection() {
  return (
    <FormSection title={m.sections.stelle}>
      <TextField
        name="firma"
        label={messages.fields.firma}
        required
        placeholder={m.placeholders.firma}
        autoComplete="organization"
        maxLength={LIMITS.firma}
      />
      <FieldRow>
        <TextField
          name="rolle"
          label={messages.fields.rolle}
          placeholder={m.placeholders.rolle}
          autoComplete="organization-title"
          maxLength={LIMITS.rolle}
        />
        <TextField name="ort" label={messages.fields.ort} placeholder={m.placeholders.ort} autoComplete="off" maxLength={LIMITS.ort} />
      </FieldRow>
      <div className="flex flex-wrap gap-x-6 gap-y-4">
        <ChoiceField name="modus" label={messages.fields.modus} options={MODUS_OPTIONS} allowNone />
        <ChoiceField name="typ" label={messages.fields.typ} options={TYP_OPTIONS} />
      </div>
      <TextField
        name="link"
        type="url"
        inputMode="url"
        label={messages.fields.link}
        hint={m.hints.link}
        placeholder={m.placeholders.link}
        autoComplete="url"
      />
    </FormSection>
  );
}
