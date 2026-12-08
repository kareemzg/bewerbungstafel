import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { buildDemoData } from "@/shared/data/demo";
import { countByStatus } from "@/features/board/lib/logic";
import { useUi } from "@/features/board/store/ui";
import { resetUiStore } from "@/features/board/store/test-utils";
import { StatusFilterMenu } from "./status-filter-menu";

const byStatus = countByStatus(buildDemoData(new Date("2026-11-30T12:00:00.000Z")));

beforeEach(resetUiStore);

async function openMenu() {
  const user = userEvent.setup();
  render(<StatusFilterMenu byStatus={byStatus} />);
  await user.click(screen.getByRole("button", { name: /Status/ }));
  return user;
}

describe("StatusFilterMenu", () => {
  it("lists every status with a checkbox", async () => {
    await openMenu();
    expect(screen.getAllByRole("menuitemcheckbox")).toHaveLength(9);
  });

  it("adds and removes statuses while staying open", async () => {
    const user = await openMenu();
    await user.click(screen.getByRole("menuitemcheckbox", { name: /Angebot/ }));
    expect([...useUi.getState().filter]).toEqual(["angebot"]);
    expect(screen.getByRole("menu")).toBeInTheDocument();

    await user.click(screen.getByRole("menuitemcheckbox", { name: /Angebot/ }));
    expect(useUi.getState().filter.size).toBe(0);
  });

  it("counts a custom selection on the trigger", () => {
    useUi.setState({ filter: new Set(["angebot", "absage"]) });
    render(<StatusFilterMenu byStatus={byStatus} />);
    expect(screen.getByRole("button", { name: "Status, 2 ausgewählt" })).toBeInTheDocument();
  });
});
