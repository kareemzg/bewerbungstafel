import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getRepo } from "@/shared/data";
import { makeBewerbung } from "@/shared/data/test-utils";
import { openOverlay, useOverlayRoute } from "@/shared/overlay";
import { ASSISTANTS } from "../lib/assistants";
import { buildPrompt } from "../lib/prompt";
import { toVorbereitungRoute } from "../lib/route";
import { VorbereitungDialog } from "./vorbereitung-dialog";

const entry = makeBewerbung({
  firma: "Rheinpixel",
  rolle: "Frontend Engineer",
  stack: ["React"],
  luecken: ["GraphQL"],
  notiz: "Case Study mitbringen.",
});

function Harness() {
  const route = toVorbereitungRoute(useOverlayRoute());
  return (
    <>
      <VorbereitungDialog route={route} onFocusFallback={() => undefined} />
      <Toaster />
    </>
  );
}

/** userEvent installs its own clipboard stub, so the spy goes on after `setup()`. */
async function renderOpen(id = entry.id) {
  const user = userEvent.setup();
  const writeText = vi.spyOn(navigator.clipboard, "writeText");
  render(<Harness />);
  act(() => openOverlay({ kind: "vorbereitung", id }));
  return { user, writeText };
}

beforeEach(async () => {
  await getRepo().bulkPut([entry]);
});

afterEach(async () => {
  window.history.replaceState(null, "", "/");
  await getRepo().clear();
});

describe("VorbereitungDialog", () => {
  it("shows the prompt for the entry from the URL hash", async () => {
    await renderOpen();
    const field = await screen.findByRole("textbox", { name: "Prompt" });
    const dialog = screen.getByRole("dialog", { name: "Vorbereitung starten" });
    expect(dialog).toHaveAccessibleDescription("Rheinpixel · Frontend Engineer");
    expect(field).toHaveValue(buildPrompt(entry));
    expect(field).toHaveAttribute("readonly");
    expect(field).toHaveAccessibleDescription(/Enthält deine Notiz/);
  });

  it("copies the prompt and confirms it", async () => {
    const { user, writeText } = await renderOpen();
    await user.click(await screen.findByRole("button", { name: "Prompt kopieren" }));
    expect(writeText).toHaveBeenCalledWith(buildPrompt(entry));
    expect(await screen.findByText("Prompt kopiert. Füg ihn im Chat ein.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kopiert" })).toBeInTheDocument();
  });

  it("selects the prompt for a manual copy when the browser refuses", async () => {
    const { user, writeText } = await renderOpen();
    writeText.mockRejectedValue(new Error("denied"));
    await user.click(await screen.findByRole("button", { name: "Prompt kopieren" }));
    expect(await screen.findByText(/Kopieren hat nicht geklappt/)).toBeInTheDocument();
    const field = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Prompt" });
    expect(field).toHaveFocus();
    expect(field.selectionEnd - field.selectionStart).toBe(field.value.length);
  });

  it("links to blank chats in a new tab and copies on click, never putting the prompt in the URL", async () => {
    const { user, writeText } = await renderOpen();
    const links = await screen.findAllByRole("link");
    expect(links).toHaveLength(ASSISTANTS.length);
    for (const link of links) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link.getAttribute("href")).not.toMatch(/[?#]/);
    }
    // jsdom doesn't navigate; the click still runs the handler.
    await user.click(screen.getByRole("link", { name: /^Claude/ }));
    expect(writeText).toHaveBeenCalledWith(buildPrompt(entry));
  });

  it("closes with the close button", async () => {
    const { user } = await renderOpen();
    await user.click(screen.getByRole("button", { name: "Vorbereitung schließen" }));
    expect(window.location.hash).toBe("");
  });

  it("closes with a single notice when the entry is gone", async () => {
    await renderOpen("weg");
    await waitFor(() => expect(window.location.hash).toBe(""));
    expect(await screen.findAllByText("Diese Bewerbung gibt es nicht mehr.")).toHaveLength(1);
  });
});
