"use client";

import { useId, type ReactNode } from "react";
import { useFormContext, type FieldPath } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import type { FormValues } from "../lib/form-values";
import { errorText } from "../lib/error-text";

export type ControlProps = {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
  required?: boolean;
};

export type FormFieldProps = {
  name: FieldPath<FormValues>;
  label: string;
  hint?: string;
  required?: boolean;
  className?: string;
  /** Renders the control with the ids and ARIA state that tie it to label, hint and error. */
  children: (control: ControlProps) => ReactNode;
};

/** Label, hint and error around any control, wired to the field's validation state. */
export function FormField({ name, label, hint, required, className, children }: FormFieldProps) {
  const id = useId();
  const { getFieldState, formState } = useFormContext<FormValues>();
  const { error } = getFieldState(name, formState);
  const message = error && errorText(name, error.message);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [message && errorId, hint && hintId].filter(Boolean).join(" ") || undefined;

  return (
    <Field data-invalid={message ? true : undefined} className={className}>
      <FieldLabel htmlFor={id}>
        {label}
        {required && (
          <span aria-hidden className="-ml-1 text-destructive">
            *
          </span>
        )}
      </FieldLabel>
      {children({ id, "aria-invalid": Boolean(message), "aria-describedby": describedBy, required })}
      {hint && <FieldDescription id={hintId}>{hint}</FieldDescription>}
      {/* No role="alert": several errors at once would talk over each other. Focus moves to the first one. */}
      {message && (
        <FieldError id={errorId} role={undefined}>
          {message}
        </FieldError>
      )}
    </Field>
  );
}
