import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useUi } from "@/features/board/store/ui";
import { resetUiStore } from "@/features/board/store/test-utils";
import { ViewToggle } from "./view-toggle";

beforeEach(resetUiStore);

describe("ViewToggle", () => {
  it("marks the current view and switches to the other one", async () => {
    render(<ViewToggle ansicht="liste" />);
    expect(screen.getByRole("radio", { name: "Liste" })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("radio", { name: "Kanban" }));
    expect(useUi.getState().ansicht).toBe("kanban");
  });
});
