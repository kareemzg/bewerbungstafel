"use client";

import { useController } from "react-hook-form";
import { ChoiceGroup, type ChoiceGroupProps } from "@/shared/choice/choice-group";
import type { FormValues } from "../lib/form-values";

type ChoiceName = "modus" | "typ" | "gehalt.waehrung" | "gehalt.zeitraum";

/** `ChoiceGroup` bound to a form field. */
export function ChoiceField({
  name,
  ...props
}: { name: ChoiceName } & Omit<ChoiceGroupProps, "value" | "onChange">) {
  const { field } = useController<FormValues, ChoiceName>({ name });
  return (
    <ChoiceGroup {...props} value={field.value} onChange={field.onChange} />
  );
}
