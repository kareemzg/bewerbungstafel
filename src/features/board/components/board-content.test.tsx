import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { buildDemoData } from "@/shared/data/demo";
import type { BoardData } from "@/features/board/hooks/use-board";
import { countByStatus, counters } from "@/features/board/lib/logic";
import { useUi } from "@/features/board/store/ui";
import { resetUiStore } from "@/features/board/store/test-utils";
import { BoardContent } from "./board-content";

const now = new Date("2026-11-30T12:00:00.000Z");
const demo = buildDemoData(now);
const data = (visible = demo): BoardData => ({
  total: demo.length,
  demoIds: [],
  visible,
  counts: counters(demo),
  byStatus: countByStatus(demo),
});
const cardProps = { now, onOpen: () => undefined, modal: true };

beforeEach(resetUiStore);

describe("BoardContent", () => {
  it("announces loading before data arrives", () => {
    render(<BoardContent data={null} ansicht="liste" {...cardProps} />);
    expect(screen.getByRole("status")).toHaveTextContent("Bewerbungen werden geladen");
  });

  it("shows the empty state when there is no data at all", () => {
    render(<BoardContent data={{ ...data([]), total: 0 }} ansicht="liste" {...cardProps} />);
    expect(screen.getByRole("heading", { name: "Noch keine Bewerbungen" })).toBeInTheDocument();
  });

  it("offers to reset the filter when nothing matches", async () => {
    useUi.setState({ filter: new Set(["absage"]) });
    render(<BoardContent data={data([])} ansicht="liste" {...cardProps} />);
    await userEvent.click(screen.getByRole("button", { name: "Filter zurücksetzen" }));
    expect(useUi.getState().filter.size).toBe(0);
  });

  it("renders the list view with one card per visible entry", () => {
    render(<BoardContent data={data()} ansicht="liste" {...cardProps} />);
    expect(screen.getByRole("list", { name: "Bewerbungen" }).children).toHaveLength(demo.length);
  });

  it("renders the Kanban view as five labelled columns", () => {
    render(<BoardContent data={data()} ansicht="kanban" {...cardProps} />);
    expect(screen.getAllByRole("region")).toHaveLength(5);
  });
});
