import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DiscardDialog } from "./discard-dialog";

function renderDialog() {
  const props = { onKeep: vi.fn(), onDiscard: vi.fn() };
  render(<DiscardDialog open {...props} />);
  return props;
}

describe("DiscardDialog", () => {
  it("is an alert dialog that focuses the safe choice", () => {
    renderDialog();
    expect(screen.getByRole("alertdialog", { name: "Änderungen verwerfen?" })).toHaveAccessibleDescription(
      "Was du hier eingegeben hast, geht verloren.",
    );
    expect(screen.getByRole("button", { name: "Weiter bearbeiten" })).toHaveFocus();
  });

  it("keeps editing on Escape", async () => {
    const { onKeep, onDiscard } = renderDialog();
    await userEvent.keyboard("{Escape}");
    expect(onKeep).toHaveBeenCalled();
    expect(onDiscard).not.toHaveBeenCalled();
  });

  it("discards on request", async () => {
    const { onDiscard } = renderDialog();
    await userEvent.click(screen.getByRole("button", { name: "Verwerfen" }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });
});
