import { FieldDescription } from "@/components/ui/field";
import { WAEHRUNGEN, ZEITRAEUME } from "@/shared/data/schema";
import { messages } from "@/shared/i18n";
import { toOptions } from "@/shared/choice/choice-group";
import { ChoiceField } from "./choice-field";
import { FieldRow, FormSection } from "./form-section";
import { TextField } from "./text-field";

const m = messages.form;
const WAEHRUNG_OPTIONS = WAEHRUNGEN.map((w) => ({ value: w, label: w }));
const ZEITRAUM_OPTIONS = toOptions(ZEITRAEUME, messages.zeitraum);

export function GehaltSection() {
  return (
    <FormSection title={m.sections.gehalt}>
      <FieldRow>
        <TextField
          name="gehalt.min"
          label={m.labels.gehaltMin}
          inputMode="decimal"
          placeholder={m.placeholders.gehaltMin}
          autoComplete="off"
        />
        <TextField
          name="gehalt.max"
          label={m.labels.gehaltMax}
          inputMode="decimal"
          placeholder={m.placeholders.gehaltMax}
          autoComplete="off"
        />
      </FieldRow>
      <FieldDescription className="-mt-2">{m.hints.gehalt}</FieldDescription>
      <div className="flex flex-wrap gap-x-6 gap-y-4">
        <ChoiceField name="gehalt.waehrung" label={m.labels.waehrung} options={WAEHRUNG_OPTIONS} />
        <ChoiceField name="gehalt.zeitraum" label={m.labels.zeitraum} options={ZEITRAUM_OPTIONS} />
      </div>
    </FormSection>
  );
}
