import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { act } from "react";
import { Toaster, toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import { undoToast } from "./undo-toast";

afterEach(() => {
  toast.dismiss();
});

function show(undo: () => Promise<unknown>) {
  render(<Toaster />);
  act(() => undoToast("„Acme“ gelöscht", { undo, undone: "„Acme“ wiederhergestellt" }));
  return userEvent.setup();
}

describe("undoToast", () => {
  it("confirms the change, then the undo", async () => {
    const undo = vi.fn().mockResolvedValue(undefined);
    const user = show(undo);
    expect(await screen.findByText("„Acme“ gelöscht")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Rückgängig" }));
    expect(undo).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("„Acme“ wiederhergestellt")).toBeInTheDocument();
  });

  it("says so when the undo fails", async () => {
    const user = show(vi.fn().mockRejectedValue(new Error("weg")));
    await user.click(await screen.findByRole("button", { name: "Rückgängig" }));
    expect(await screen.findByText(/Rückgängig machen hat nicht geklappt/)).toBeInTheDocument();
  });
});
