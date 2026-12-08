import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRepo } from "@/shared/data";
import { openOverlay, useOverlayRoute } from "@/shared/overlay";
import { toFormRoute, type FormRoute } from "../lib/route";
import { FormDialog } from "./form-dialog";

afterEach(async () => {
  window.history.replaceState(null, "", "/");
  await getRepo().clear();
});

function Harness({ onSaved }: { onSaved: (id: string) => void }) {
  const route = toFormRoute(useOverlayRoute());
  return (
    <>
      <FormDialog route={route} onSaved={onSaved} onFocusFallback={() => undefined} />
      <Toaster />
    </>
  );
}

function renderOpen(route: FormRoute) {
  const onSaved = vi.fn();
  render(<Harness onSaved={onSaved} />);
  act(() => openOverlay(route));
  return { onSaved, user: userEvent.setup() };
}

describe("FormDialog", () => {
  it("opens from the URL hash with a title", () => {
    renderOpen({ kind: "neu" });
    expect(screen.getByRole("dialog", { name: "Neue Bewerbung" })).toBeInTheDocument();
  });

  it("closes without asking when nothing was typed", async () => {
    const { user } = renderOpen({ kind: "neu" });
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(window.location.hash).toBe("");
  });

  it("asks before discarding typed input and can keep editing", async () => {
    const { user } = renderOpen({ kind: "neu" });
    await user.type(screen.getByRole("textbox", { name: "Firma" }), "Acme");
    await user.click(screen.getByRole("button", { name: "Abbrechen" }));

    expect(screen.getByRole("alertdialog", { name: "Änderungen verwerfen?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Weiter bearbeiten" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Firma" })).toHaveValue("Acme");
  });

  it("discards typed input on request", async () => {
    const { user } = renderOpen({ kind: "neu" });
    await user.type(screen.getByRole("textbox", { name: "Firma" }), "Acme");
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Verwerfen" }));
    await waitFor(() => expect(window.location.hash).toBe(""));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("restores the form and asks when the browser goes back with unsaved input", async () => {
    const { user } = renderOpen({ kind: "neu" });
    await user.type(screen.getByRole("textbox", { name: "Firma" }), "Acme");
    act(() => {
      window.history.replaceState(null, "", "/");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });

    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();
    expect(window.location.hash).toBe("#neu");
    // Behind the open confirmation, so hidden from the accessibility tree.
    expect(screen.getByRole("textbox", { name: "Firma", hidden: true })).toHaveValue("Acme");
  });

  it("edits an existing entry and reports the saved id", async () => {
    const created = await getRepo().create({ firma: "Acme", rolle: "Dev" });
    const { user, onSaved } = renderOpen({ kind: "bearbeiten", id: created.id });
    expect(screen.getByRole("dialog", { name: "Bewerbung bearbeiten" })).toBeInTheDocument();

    const rolle = await screen.findByRole("textbox", { name: "Rolle" });
    await user.clear(rolle);
    await user.type(rolle, "Lead");
    await user.click(screen.getByRole("button", { name: "Speichern" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(created.id));
    expect((await getRepo().get(created.id))?.rolle).toBe("Lead");
  });

  it("closes with a notice when the entry does not exist", async () => {
    renderOpen({ kind: "bearbeiten", id: "gibt-es-nicht" });
    expect(await screen.findByText("Diese Bewerbung gibt es nicht mehr.")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  describe("taken over from a job ad", () => {
    const daten = JSON.stringify({
      v: 2,
      url: "https://jobs.example.org/ad/1",
      text: "Du arbeitest mit React und TypeScript.",
      posting: {
        "@type": "JobPosting",
        title: "Frontend Developer (m/w/d)",
        hiringOrganization: { name: "Elbwerk GmbH" },
        jobLocation: { address: { addressLocality: "Hamburg" } },
        employmentType: "CONTRACTOR",
        baseSalary: { currency: "EUR", value: { minValue: 80, maxValue: 95, unitText: "HOUR" } },
      },
    });

    it("opens pre-filled, says what was taken over, and saves it", async () => {
      const { user, onSaved } = renderOpen({ kind: "uebernehmen", daten });
      const dialog = screen.getByRole("dialog", { name: "Neue Bewerbung" });
      expect(dialog).toHaveAccessibleDescription(
        "Aus der Anzeige übernommen: Firma, Rolle, Ort, Anstellung, Gehalt. Prüf die Angaben vor dem Speichern. " +
          "Unter Stack stehen Vorschläge aus dem Anzeigentext.",
      );
      expect(await screen.findByRole("textbox", { name: "Firma" })).toHaveValue("Elbwerk GmbH");
      expect(screen.getByRole("textbox", { name: "Rolle" })).toHaveValue("Frontend Developer (m/w/d)");
      expect(screen.getByRole("textbox", { name: "Stellenanzeige" })).toHaveValue("https://jobs.example.org/ad/1");
      expect(screen.getByRole("radio", { name: "Freelance" })).toBeChecked();
      expect(screen.queryByRole("list", { name: "Stack" })).not.toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "React hinzufügen" }));
      await user.click(screen.getByRole("button", { name: "Anlegen" }));
      await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
      const [saved] = await getRepo().list();
      expect(saved).toMatchObject({
        firma: "Elbwerk GmbH",
        ort: "Hamburg",
        typ: "freelance",
        status: "noch_nicht_beworben",
        link: "https://jobs.example.org/ad/1",
        gehalt: { min: 80, max: 95, waehrung: "EUR", zeitraum: "stunde" },
        stack: ["React"],
      });
    });

    it("counts the taken-over values as changes, so closing asks first", async () => {
      const { user } = renderOpen({ kind: "uebernehmen", daten });
      await screen.findByDisplayValue("Elbwerk GmbH");
      await user.keyboard("{Escape}");
      expect(screen.getByRole("alertdialog", { name: "Änderungen verwerfen?" })).toBeInTheDocument();
    });

    it("shows the re-drag tip apart from the notice, and reads both out, for an old bookmarklet", async () => {
      renderOpen({ kind: "uebernehmen", daten: JSON.stringify({ ...JSON.parse(daten), v: 1, text: undefined }) });
      const tipp = screen.getByText(/^Dein Lesezeichen „Zur Bewerbungstafel“ ist veraltet/);
      expect(screen.getByText(/^Aus der Anzeige übernommen/)).not.toContainElement(tipp);
      expect(screen.getByRole("dialog", { name: "Neue Bewerbung" })).toHaveAccessibleDescription(
        /Prüf die Angaben vor dem Speichern\.\s*Dein Lesezeichen/,
      );
      expect(await screen.findByRole("textbox", { name: "Firma" })).toHaveValue("Elbwerk GmbH");
    });

    it("opens an empty form with a notice when the data is unreadable", async () => {
      renderOpen({ kind: "uebernehmen", daten: "{kaputt" });
      expect(screen.getByRole("dialog", { name: "Neue Bewerbung" })).toHaveAccessibleDescription(
        /Die übergebenen Daten waren nicht lesbar/,
      );
      expect(await screen.findByRole("textbox", { name: "Firma" })).toHaveValue("");
    });
  });
});
