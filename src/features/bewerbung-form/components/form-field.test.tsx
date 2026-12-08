import { useEffect } from "react";
import { render, screen } from "@testing-library/react";
import { FormProvider, useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";
import { toFormValues, type FormValues } from "../lib/form-values";
import { FormField } from "./form-field";

function Harness({ error }: { error?: string }) {
  const form = useForm<FormValues>({ defaultValues: toFormValues() });
  useEffect(() => {
    if (error) form.setError("link", { message: error });
  }, [error, form]);
  return (
    <FormProvider {...form}>
      <FormField name="link" label="Stellenanzeige" hint="https:// ergänzen wir automatisch." required>
        {(control) => <input {...control} />}
      </FormField>
    </FormProvider>
  );
}

describe("FormField", () => {
  it("labels the control and describes it with the hint", () => {
    render(<Harness />);
    const input = screen.getByRole("textbox", { name: "Stellenanzeige" });
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-invalid", "false");
    expect(input).toHaveAccessibleDescription("https:// ergänzen wir automatisch.");
  });

  it("marks the control invalid and puts the readable error first", () => {
    render(<Harness error="Invalid URL" />);
    const input = screen.getByRole("textbox", { name: "Stellenanzeige" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(
      "Gib einen gültigen Link ein, z. B. firma.de/jobs/123. https:// ergänzen wir automatisch.",
    );
  });
});
