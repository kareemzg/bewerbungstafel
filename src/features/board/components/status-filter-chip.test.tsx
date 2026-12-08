import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { COUNTER_SETS } from "@/features/board/lib/logic";
import { useUi } from "@/features/board/store/ui";
import { resetUiStore } from "@/features/board/store/test-utils";
import { StatusFilterChip } from "./status-filter-chip";

beforeEach(resetUiStore);

describe("StatusFilterChip", () => {
  it("is absent when the filter matches a preset", () => {
    useUi.setState({ filter: new Set(COUNTER_SETS.laufend) });
    render(<StatusFilterChip />);
    expect(screen.queryByRole("button", { name: "Statusfilter entfernen" })).not.toBeInTheDocument();
  });

  it("summarises a custom selection and clears it", async () => {
    useUi.setState({ filter: new Set(["angebot", "abgeschickt"]) });
    render(<StatusFilterChip />);
    expect(screen.getByText("Abgeschickt, Angebot")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Statusfilter entfernen" }));
    expect(useUi.getState().filter.size).toBe(0);
  });
});
