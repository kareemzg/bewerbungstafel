import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRepo } from "@/shared/data";
import { getDB } from "@/shared/data/db";
import { makeBewerbung } from "@/shared/data/test-utils";
import type { Bewerbung } from "@/shared/data/schema";
import { BewerbungForm } from "./bewerbung-form";

afterEach(async () => {
  await getRepo().clear();
});

function renderForm(entry?: Bewerbung) {
  const props = { onDirtyChange: vi.fn(), onCancel: vi.fn(), onSaved: vi.fn() };
  render(
    <>
      <BewerbungForm entry={entry} {...props} />
      <Toaster />
    </>,
  );
  return { ...props, user: userEvent.setup() };
}

const field = (name: string) => screen.getByRole("textbox", { name });

describe("BewerbungForm", () => {
  it("focuses the company field", async () => {
    renderForm();
    await waitFor(() => expect(field("Firma")).toHaveFocus());
  });

  it("creates an entry from the company alone", async () => {
    const { user, onSaved } = renderForm();
    await user.type(field("Firma"), "Rheinpixel");
    await user.click(screen.getByRole("button", { name: "Anlegen" }));

    const [saved] = await getRepo().list();
    expect(saved).toMatchObject({ firma: "Rheinpixel", status: "noch_nicht_beworben", gehalt: undefined });
    expect(onSaved).toHaveBeenCalledWith(saved);
    expect(await screen.findByText("„Rheinpixel“ angelegt")).toBeInTheDocument();
  });

  it("explains a missing company on the field and does not save", async () => {
    const { user, onSaved } = renderForm();
    await user.click(screen.getByRole("button", { name: "Anlegen" }));

    expect(field("Firma")).toHaveAttribute("aria-invalid", "true");
    expect(field("Firma")).toHaveAccessibleDescription("Gib die Firma an.");
    expect(field("Firma")).toHaveFocus();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("reads German amounts, completes the link and stores tags", async () => {
    const { user } = renderForm();
    await user.type(field("Firma"), "Acme");
    await user.type(field("Von"), "60.000");
    await user.type(field("Stellenanzeige"), "acme.de/jobs/1");
    await user.type(field("Stack"), "React, TypeScript,");
    await user.click(screen.getByRole("button", { name: "Anlegen" }));

    const [saved] = await getRepo().list();
    expect(saved).toMatchObject({
      gehalt: { min: 60000, max: undefined, waehrung: "EUR", zeitraum: "jahr" },
      link: "https://acme.de/jobs/1",
      stack: ["React", "TypeScript"],
    });
  });

  it("shows a salary range problem on the upper bound", async () => {
    const { user } = renderForm();
    await user.type(field("Firma"), "Acme");
    await user.type(field("Von"), "70000");
    await user.type(field("Bis"), "60000");
    await user.click(screen.getByRole("button", { name: "Anlegen" }));

    expect(field("Bis")).toHaveAccessibleDescription("„Bis“ darf nicht kleiner als „Von“ sein.");
    expect(await getRepo().list()).toHaveLength(0);
  });

  it("saves an edit and clears fields the user emptied", async () => {
    const entry = makeBewerbung({ firma: "Acme", ort: "Köln", link: "https://acme.de" });
    await getRepo().bulkPut([entry]);
    const { user, onDirtyChange } = renderForm(entry);

    await user.clear(field("Stellenanzeige"));
    expect(onDirtyChange).toHaveBeenLastCalledWith(true);
    await user.click(screen.getByRole("button", { name: "Speichern" }));

    expect(await getRepo().get(entry.id)).toMatchObject({ ort: "Köln", link: undefined });
  });

  it("saves with Ctrl+Enter", async () => {
    const { user } = renderForm();
    await user.type(field("Firma"), "Acme{Control>}{Enter}{/Control}");
    expect(await getRepo().list()).toHaveLength(1);
  });

  it("saves once when the save shortcut fires twice", async () => {
    const { user, onSaved } = renderForm();
    await user.type(field("Firma"), "Acme{Control>}{Enter}{Enter}{/Control}");
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(await getRepo().list()).toHaveLength(1);
  });

  it("keeps the input and says so when saving fails", async () => {
    const { user, onSaved } = renderForm();
    await user.type(field("Firma"), "Acme");
    // A real storage failure: the database is closed underneath the form.
    getDB().close({ disableAutoOpen: true });
    try {
      await user.click(screen.getByRole("button", { name: "Anlegen" }));
      expect(await screen.findByText("Speichern hat nicht geklappt. Versuch es bitte noch einmal.")).toBeInTheDocument();
    } finally {
      await getDB().open();
    }
    expect(onSaved).not.toHaveBeenCalled();
    expect(field("Firma")).toHaveValue("Acme");

    await user.click(screen.getByRole("button", { name: "Anlegen" }));
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
  });
});
