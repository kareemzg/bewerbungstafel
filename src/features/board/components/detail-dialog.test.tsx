import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { buildDemoData } from "@/shared/data/demo";
import { useUi } from "@/features/board/store/ui";
import { resetUiStore } from "@/features/board/store/test-utils";
import { DetailDialog } from "./detail-dialog";

const now = new Date("2026-11-30T12:00:00.000Z");
const nordlicht = buildDemoData(now)[0]!;

beforeEach(resetUiStore);

describe("DetailDialog", () => {
  it("renders nothing when no entry is selected", () => {
    render(<DetailDialog app={undefined} now={now} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows the entry as a modal dialog labelled by the firma", () => {
    render(<DetailDialog app={nordlicht} now={now} />);
    const dialog = screen.getByRole("dialog", { name: "Nordlicht Software GmbH" });
    expect(within(dialog).getByRole("combobox", { name: "Status" })).toHaveTextContent("Gespräch vereinbart");
    expect(within(dialog).getAllByText("Lücke:", { exact: false })).toHaveLength(nordlicht.luecken.length);
  });

  it("clears the selection when closed", async () => {
    useUi.setState({ selectedId: nordlicht.id });
    render(<DetailDialog app={nordlicht} now={now} />);
    await userEvent.click(screen.getByRole("button", { name: "Details schließen" }));
    expect(useUi.getState().selectedId).toBeNull();
  });
});
