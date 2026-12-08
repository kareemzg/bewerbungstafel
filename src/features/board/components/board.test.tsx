import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getRepo } from "@/shared/data";
import { buildDemoData } from "@/shared/data/demo";
import { usePrefs } from "@/shared/preferences/store";
import { resetUiStore } from "@/features/board/store/test-utils";
import { Board } from "./board";

// Integration test for the screen: real repo on fake-indexeddb, narrow viewport (the
// matchMedia stub never matches), so the detail opens as a dialog.
beforeEach(async () => {
  resetUiStore();
  await getRepo().bulkPut(buildDemoData());
});

afterEach(async () => {
  usePrefs.setState({ newShortcut: false });
  window.history.replaceState(null, "", "/");
  await getRepo().clear();
});

describe("Board", () => {
  it("lists all entries with the result count", async () => {
    render(<Board />);
    const list = await screen.findByRole("list", { name: "Bewerbungen" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(8);
    expect(screen.getByText("8 Bewerbungen")).toBeInTheDocument();
  });

  it("filters by preset and updates the count", async () => {
    render(<Board />);
    await screen.findByRole("list", { name: "Bewerbungen" });
    await userEvent.click(screen.getByRole("radio", { name: /Absagen/ }));
    expect(within(screen.getByRole("list", { name: "Bewerbungen" })).getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("1 von 8 Bewerbungen")).toBeInTheDocument();
  });

  it("opens the detail of a card as a dialog", async () => {
    render(<Board />);
    await userEvent.click(await screen.findByRole("button", { name: /Nordlicht Software GmbH/ }));
    expect(screen.getByRole("dialog", { name: "Nordlicht Software GmbH" })).toBeInTheDocument();
  });

  it("adds an entry through the form and shows it", async () => {
    const user = userEvent.setup();
    render(<Board />);
    await screen.findByRole("list", { name: "Bewerbungen" });
    await user.click(screen.getByRole("button", { name: /^Neu/ }));

    const form = await screen.findByRole("dialog", { name: "Neue Bewerbung" });
    await user.type(within(form).getByRole("textbox", { name: "Firma" }), "Elbwerk");
    await user.click(within(form).getByRole("button", { name: "Anlegen" }));

    expect(await screen.findByRole("dialog", { name: "Elbwerk" })).toBeInTheDocument();
    expect(screen.getByText("9 Bewerbungen")).toBeInTheDocument();
  });

  it("opens the edit form from the detail", async () => {
    const user = userEvent.setup();
    render(<Board />);
    await user.click(await screen.findByRole("button", { name: /Nordlicht Software GmbH/ }));
    await user.click(screen.getByRole("button", { name: "Bearbeiten" }));

    const form = await screen.findByRole("dialog", { name: "Bewerbung bearbeiten" });
    expect(await within(form).findByRole("textbox", { name: "Firma" })).toHaveValue("Nordlicht Software GmbH");
    expect(screen.queryByRole("dialog", { name: "Nordlicht Software GmbH" })).not.toBeInTheDocument();
  });

  it("opens the interview prep from the detail and returns to it", async () => {
    const user = userEvent.setup();
    render(<Board />);
    await user.click(await screen.findByRole("button", { name: /Nordlicht Software GmbH/ }));
    await user.click(screen.getByRole("button", { name: "Vorbereitung starten" }));

    const prep = await screen.findByRole("dialog", { name: "Vorbereitung starten" });
    const prompt = await within(prep).findByRole<HTMLTextAreaElement>("textbox", { name: "Prompt" });
    expect(prompt.value).toContain("Nordlicht Software GmbH");
    expect(screen.queryByRole("dialog", { name: "Nordlicht Software GmbH" })).not.toBeInTheDocument();

    await user.click(within(prep).getByRole("button", { name: "Schließen" }));
    expect(await screen.findByRole("dialog", { name: "Nordlicht Software GmbH" })).toBeInTheDocument();
  });

  it("opens the settings from the header and returns focus to the gear", async () => {
    const user = userEvent.setup();
    render(<Board />);
    await screen.findByRole("list", { name: "Bewerbungen" });
    const gear = screen.getByRole("button", { name: "Einstellungen" });
    await user.click(gear);
    expect(window.location.hash).toBe("#einstellungen");
    const settings = await screen.findByRole("dialog", { name: "Einstellungen" });
    await user.click(within(settings).getByRole("button", { name: "Einstellungen schließen" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Einstellungen" })).not.toBeInTheDocument());
    expect(gear).toHaveFocus();
  });

  describe("N shortcut", () => {
    it("does nothing until switched on in the settings", async () => {
      const user = userEvent.setup();
      render(<Board />);
      await screen.findByRole("list", { name: "Bewerbungen" });
      await user.keyboard("n");
      expect(window.location.hash).toBe("");

      usePrefs.setState({ newShortcut: true });
      await user.keyboard("n");
      expect(window.location.hash).toBe("#neu");
    });

    it("leaves the letter to an open detail and its status select", async () => {
      usePrefs.setState({ newShortcut: true });
      const user = userEvent.setup();
      render(<Board />);
      await user.click(await screen.findByRole("button", { name: /Nordlicht Software GmbH/ }));
      const detail = screen.getByRole("dialog", { name: "Nordlicht Software GmbH" });
      within(detail).getByRole("combobox", { name: "Status" }).focus();
      await user.keyboard("n");
      expect(window.location.hash).toBe("");
    });
  });
});
