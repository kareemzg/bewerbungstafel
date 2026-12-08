import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster, toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getRepo } from "@/shared/data";
import { getDB } from "@/shared/data/db";
import { makeBewerbung } from "@/shared/data/test-utils";
import { RESULTS_ID } from "@/features/board/lib/dom";
import { useUi } from "@/features/board/store/ui";
import { resetUiStore } from "@/features/board/store/test-utils";
import { CardDetail } from "./card-detail";

const now = new Date("2026-11-30T12:00:00.000Z");
const entry = makeBewerbung({ firma: "Rheinpixel", stack: ["React"], luecken: ["GraphQL"] });

beforeEach(async () => {
  resetUiStore();
  useUi.setState({ selectedId: entry.id });
  await getRepo().bulkPut([entry]);
});

afterEach(async () => {
  // Sonner keeps toasts in module state; clear them so each test sees only its own.
  toast.dismiss();
  await getRepo().clear();
});

function renderDetail() {
  render(
    <>
      <p id={RESULTS_ID} tabIndex={-1} />
      <CardDetail app={entry} now={now} />
      <Toaster />
    </>,
  );
}

describe("CardDetail", () => {
  it("shows the status control and the stack and gap tags", () => {
    renderDetail();
    expect(screen.getByRole("combobox", { name: "Status" })).toHaveTextContent("Abgeschickt");
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("GraphQL")).toBeInTheDocument();
  });

  it("deletes the entry, closes the detail and moves focus to the result count", async () => {
    renderDetail();
    await userEvent.click(screen.getByRole("button", { name: "Löschen" }));
    expect(await getRepo().get(entry.id)).toBeUndefined();
    expect(useUi.getState().selectedId).toBeNull();
    expect(document.activeElement).toHaveAttribute("id", RESULTS_ID);
  });

  it("restores the entry from the undo toast and confirms it", async () => {
    renderDetail();
    await userEvent.click(screen.getByRole("button", { name: "Löschen" }));
    expect(await screen.findByText("„Rheinpixel“ gelöscht")).toBeInTheDocument();
    await userEvent.click(await screen.findByRole("button", { name: "Rückgängig" }));
    expect(await screen.findByText("„Rheinpixel“ wiederhergestellt")).toBeInTheDocument();
    expect(await getRepo().get(entry.id)).toEqual(entry);
  });

  it("confirms a status change and undoes it without a trace in the history", async () => {
    const user = userEvent.setup();
    renderDetail();
    await user.click(screen.getByRole("combobox", { name: "Status" }));
    await user.click(await screen.findByRole("option", { name: /Angebot/ }));

    expect(await screen.findByText("Status geändert: Angebot")).toBeInTheDocument();
    expect((await getRepo().get(entry.id))?.status).toBe("angebot");

    await user.click(screen.getByRole("button", { name: "Rückgängig" }));
    expect(await screen.findByText("Status zurückgesetzt: Abgeschickt")).toBeInTheDocument();
    expect(await getRepo().get(entry.id)).toEqual(entry);
  });

  it("says so when a status change or delete can't be stored", async () => {
    const user = userEvent.setup();
    renderDetail();
    // A real storage failure: the database is closed underneath.
    getDB().close({ disableAutoOpen: true });
    try {
      await user.click(screen.getByRole("combobox", { name: "Status" }));
      await user.click(await screen.findByRole("option", { name: /Angebot/ }));
      expect(await screen.findByText(/Status konnte nicht geändert werden/)).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Löschen" }));
      expect(await screen.findByText(/Löschen hat nicht geklappt/)).toBeInTheDocument();
      expect(useUi.getState().selectedId).toBe(entry.id);
    } finally {
      await getDB().open();
    }
  });
});
