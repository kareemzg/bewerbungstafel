"use client";

import type { ComponentProps } from "react";
import { useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import type { FormValues } from "../lib/form-values";
import { FormField, type FormFieldProps } from "./form-field";

type TextFieldProps = Omit<FormFieldProps, "children"> &
  Omit<ComponentProps<typeof Input>, "name" | "id" | "required" | "className">;

export function TextField({ name, label, hint, required, className, ...inputProps }: TextFieldProps) {
  const { register } = useFormContext<FormValues>();
  return (
    <FormField name={name} label={label} hint={hint} required={required} className={className}>
      {(control) => <Input {...control} {...inputProps} {...register(name)} className="h-9" />}
    </FormField>
  );
}
