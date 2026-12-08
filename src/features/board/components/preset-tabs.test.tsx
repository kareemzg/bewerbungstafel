import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { buildDemoData } from "@/shared/data/demo";
import { COUNTER_SETS, counters } from "@/features/board/lib/logic";
import { useUi } from "@/features/board/store/ui";
import { resetUiStore } from "@/features/board/store/test-utils";
import { PresetTabs } from "./preset-tabs";

const demo = buildDemoData(new Date("2026-11-30T12:00:00.000Z"));

beforeEach(resetUiStore);

describe("PresetTabs", () => {
  it("shows a count per preset with Alle selected by default", () => {
    render(<PresetTabs counts={counters(demo)} />);
    const group = screen.getByRole("radiogroup", { name: "Übersicht und Schnellfilter" });
    expect(within(group).getByRole("radio", { name: /Alle/ })).toHaveAttribute("aria-checked", "true");
    expect(within(group).getByRole("radio", { name: /Laufend/ })).toHaveTextContent("4");
  });

  it("applies the preset's statuses as the filter", async () => {
    render(<PresetTabs counts={counters(demo)} />);
    const laufend = screen.getByRole("radio", { name: /Laufend/ });
    await userEvent.click(laufend);
    expect([...useUi.getState().filter].sort()).toEqual([...COUNTER_SETS.laufend].sort());
    expect(laufend).toHaveAttribute("aria-checked", "true");
  });

  it("clears the filter when Alle is picked", async () => {
    useUi.setState({ filter: new Set(COUNTER_SETS.absagen) });
    render(<PresetTabs counts={counters(demo)} />);
    await userEvent.click(screen.getByRole("radio", { name: /Alle/ }));
    expect(useUi.getState().filter.size).toBe(0);
  });

  it("shows placeholders while counts are loading", () => {
    render(<PresetTabs counts={null} />);
    expect(screen.getAllByText("–")).toHaveLength(4);
  });
});
