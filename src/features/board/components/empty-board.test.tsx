import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRepo } from "@/shared/data";
import { getDB } from "@/shared/data/db";
import { isDemoId } from "@/shared/data/demo";
import { makeBewerbung, makeExport } from "@/shared/data/test-utils";
import { setPlatform } from "@/shared/platform";
import { installFakePlatform } from "@/shared/platform/test-utils";
import { RESULTS_ID } from "@/features/board/lib/dom";
import { EmptyBoard } from "./empty-board";

afterEach(async () => {
  setPlatform(undefined);
  window.history.replaceState(null, "", "/");
  await getRepo().clear();
});

function renderEmpty() {
  render(
    <>
      <p id={RESULTS_ID} tabIndex={-1} />
      <EmptyBoard />
      <Toaster />
    </>,
  );
  return userEvent.setup();
}

describe("EmptyBoard", () => {
  it("explains the tool and offers the first entry and demo data", () => {
    renderEmpty();
    expect(screen.getByRole("heading", { name: "Noch keine Bewerbungen" })).toBeInTheDocument();
    expect(screen.getByText(/Alles bleibt auf deinem Gerät/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Erste Bewerbung anlegen" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Demo-Daten laden" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sicherung importieren" })).toBeInTheDocument();
  });

  it("imports a backup without asking and moves focus to the result count", async () => {
    const text = JSON.stringify(makeExport([makeBewerbung({ firma: "Aus der Sicherung" })]));
    installFakePlatform({ openFile: vi.fn(async () => ({ name: "b.json", text })) });
    const user = renderEmpty();
    await user.click(screen.getByRole("button", { name: "Sicherung importieren" }));
    expect(await screen.findByText("1 Bewerbung importiert")).toBeInTheDocument();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect((await getRepo().list()).map((b) => b.firma)).toEqual(["Aus der Sicherung"]);
    expect(document.activeElement).toHaveAttribute("id", RESULTS_ID);
  });

  it("opens the new-entry form", async () => {
    const user = renderEmpty();
    await user.click(screen.getByRole("button", { name: "Erste Bewerbung anlegen" }));
    expect(window.location.hash).toBe("#neu");
  });

  it("loads the demo data and moves focus to the result count", async () => {
    const user = renderEmpty();
    await user.click(screen.getByRole("button", { name: "Demo-Daten laden" }));
    expect(await screen.findByText("Demo-Daten geladen")).toBeInTheDocument();
    const entries = await getRepo().list();
    expect(entries.length).toBeGreaterThan(0);
    expect(entries.every((e) => isDemoId(e.id))).toBe(true);
    expect(document.activeElement).toHaveAttribute("id", RESULTS_ID);
  });

  it("says so when the demo data can't be stored", async () => {
    const user = renderEmpty();
    // A real storage failure: the database is closed underneath.
    getDB().close({ disableAutoOpen: true });
    try {
      await user.click(screen.getByRole("button", { name: "Demo-Daten laden" }));
      expect(await screen.findByText(/Demo-Daten konnten nicht geladen werden/)).toBeInTheDocument();
    } finally {
      await getDB().open();
    }
    expect(await getRepo().list()).toHaveLength(0);
  });
});
