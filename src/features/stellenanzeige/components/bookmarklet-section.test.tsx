import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster, toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import { bookmarkletHref } from "../lib/bookmarklet";
import { PAYLOAD_VERSION } from "../lib/payload";
import { BookmarkletSection } from "./bookmarklet-section";

const expectedHref = () => bookmarkletHref(`${location.origin}${location.pathname}`, PAYLOAD_VERSION);

function renderSection() {
  render(
    <>
      <BookmarkletSection />
      <Toaster />
    </>,
  );
  const user = userEvent.setup();
  /** userEvent installs its own clipboard stub, so the spy goes on after `setup()`. */
  const writeText = vi.spyOn(navigator.clipboard, "writeText");
  return { user, writeText };
}

afterEach(() => {
  toast.dismiss();
});

describe("BookmarkletSection", () => {
  it("offers the bookmarklet pointing at this app as a link to drag", () => {
    renderSection();
    expect(screen.getByRole("link", { name: "Zur Bewerbungstafel" })).toHaveAttribute("href", expectedHref());
  });

  it("does nothing but explain when the link is clicked instead of dragged", async () => {
    const { user } = renderSection();
    await user.click(screen.getByRole("link", { name: "Zur Bewerbungstafel" }));
    expect(await screen.findByText(/Hier angeklickt macht er nichts/)).toBeInTheDocument();
    expect(location.hash).toBe("");
  });

  it("copies the code and says how to use it", async () => {
    const { user, writeText } = renderSection();
    const button = screen.getByRole("button", { name: "Code kopieren" });
    expect(button).toHaveAccessibleDescription(/neues Lesezeichen anlegen/);
    await user.click(button);
    expect(writeText).toHaveBeenCalledWith(expectedHref());
    expect(await screen.findByText(/Code kopiert/)).toBeInTheDocument();
  });

  it("says so when the browser refuses to copy", async () => {
    const { user, writeText } = renderSection();
    writeText.mockRejectedValue(new Error("denied"));
    await user.click(screen.getByRole("button", { name: "Code kopieren" }));
    expect(await screen.findByText("Der Code konnte nicht kopiert werden.")).toBeInTheDocument();
  });
});
