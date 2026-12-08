import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ChoiceGroup } from "./choice-group";

const OPTIONS = [
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
];

function Harness({ allowNone }: { allowNone?: boolean }) {
  const [value, setValue] = useState("remote");
  return <ChoiceGroup label="Arbeitsmodell" value={value} onChange={setValue} options={OPTIONS} allowNone={allowNone} />;
}

describe("ChoiceGroup", () => {
  it("is a labelled radio group", async () => {
    render(<Harness />);
    expect(screen.getByRole("radiogroup", { name: "Arbeitsmodell" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Remote" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "Hybrid" }));
    expect(screen.getByRole("radio", { name: "Hybrid" })).toBeChecked();
  });

  it("keeps a required choice when the selected option is pressed again", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("radio", { name: "Remote" }));
    expect(screen.getByRole("radio", { name: "Remote" })).toBeChecked();
  });

  it("clears an optional choice when the selected option is pressed again", async () => {
    render(<Harness allowNone />);
    await userEvent.click(screen.getByRole("radio", { name: "Remote" }));
    expect(screen.getByRole("radio", { name: "Remote" })).not.toBeChecked();
  });
});
