import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { buildDemoData } from "@/shared/data/demo";
import { DETAIL_ID } from "@/features/board/lib/dom";
import { useUi } from "@/features/board/store/ui";
import { resetUiStore } from "@/features/board/store/test-utils";
import { DetailPanel } from "./detail-panel";

const now = new Date("2026-11-30T12:00:00.000Z");
const [nordlicht, second] = buildDemoData(now);

beforeEach(resetUiStore);

describe("DetailPanel", () => {
  it("shows a labelled placeholder when nothing is selected", () => {
    render(<DetailPanel app={undefined} now={now} />);
    expect(screen.getByRole("complementary", { name: "Bewerbungsdetails" })).toBeInTheDocument();
    expect(screen.getByText("Keine Bewerbung ausgewählt")).toBeInTheDocument();
  });

  it("is labelled by the entry and moves focus to its title", () => {
    render(<DetailPanel app={nordlicht} now={now} />);
    expect(screen.getByRole("complementary", { name: "Nordlicht Software GmbH" })).toHaveAttribute("id", DETAIL_ID);
    expect(screen.getByRole("heading", { level: 2, name: "Nordlicht Software GmbH" })).toHaveFocus();
  });

  it("moves focus to the new title when another entry is picked", () => {
    const { rerender } = render(<DetailPanel app={nordlicht} now={now} />);
    rerender(<DetailPanel app={second} now={now} />);
    expect(screen.getByRole("heading", { level: 2, name: second!.firma })).toHaveFocus();
  });

  it("closes on Escape", async () => {
    useUi.setState({ selectedId: nordlicht!.id });
    render(<DetailPanel app={nordlicht} now={now} />);
    await userEvent.keyboard("{Escape}");
    expect(useUi.getState().selectedId).toBeNull();
  });
});
