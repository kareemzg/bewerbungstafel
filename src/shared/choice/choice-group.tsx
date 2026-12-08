"use client";

import { useId } from "react";
import { FieldTitle } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/shared/lib/utils";

export type ChoiceOption = { value: string; label: string };

/** Builds options from a value list and its label map (e.g. `MODI` + `messages.modus`). */
export function toOptions<T extends string>(
  values: readonly T[],
  labels: Record<T, string>,
): ChoiceOption[] {
  return values.map((value) => ({ value, label: labels[value] }));
}

export type ChoiceGroupProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly ChoiceOption[];
  /** Pressing the selected option again clears the choice. */
  allowNone?: boolean;
  className?: string;
};

/** A short single choice as a segmented control (Radix: radiogroup with arrow-key navigation). */
export function ChoiceGroup({
  label,
  value,
  onChange,
  options,
  allowNone = false,
  className,
}: ChoiceGroupProps) {
  const labelId = useId();
  const change = (next: string) => {
    if (next || allowNone) onChange(next);
  };
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <FieldTitle id={labelId}>{label}</FieldTitle>
      <ToggleGroup
        type="single"
        variant="outline"
        spacing={0}
        // Joined segments don't fit four German labels on a phone: there each option is its own
        // button and the row wraps (WCAG reflow).
        className="max-sm:flex-wrap max-sm:gap-1"
        aria-labelledby={labelId}
        value={value}
        onValueChange={change}
      >
        {options.map((o) => (
          // On phones: "!" beats the joined-segment corner and border rules, so each button is whole.
          <ToggleGroupItem
            key={o.value}
            value={o.value}
            className="h-9 px-3 max-sm:rounded-lg! max-sm:border-l! data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary/90"
          >
            {o.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
