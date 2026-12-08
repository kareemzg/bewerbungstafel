import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster, toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getRepo } from "@/shared/data";
import { getDB } from "@/shared/data/db";
import { makeBewerbung, makeExport } from "@/shared/data/test-utils";
import { setPlatform, type PickedFile } from "@/shared/platform";
import { installFakePlatform } from "@/shared/platform/test-utils";
import { PREFS_DEFAULTS, usePrefs } from "@/shared/preferences/store";
import { serializeBackup } from "../lib/backup";
import { DatenSection } from "./daten-section";

const here = [makeBewerbung({ firma: "Hier" }), makeBewerbung({ firma: "Beide", rolle: "alt" })];
const backup = makeExport([makeBewerbung({ firma: "Beide", rolle: "neu" }), makeBewerbung({ firma: "Datei" })]);

/** Platform boundary: records saves, hands back the given file on open. */
function fakePlatform(picked: PickedFile | null = null) {
  return installFakePlatform({ openFile: vi.fn(async () => picked) });
}

const firmen = async () => (await getRepo().list()).map((b) => b.firma).sort();

function renderSection() {
  const onEntriesReplaced = vi.fn();
  render(
    <>
      <DatenSection onEntriesReplaced={onEntriesReplaced} />
      <Toaster />
    </>,
  );
  return { user: userEvent.setup(), onEntriesReplaced };
}

beforeEach(async () => {
  await getRepo().bulkPut(here);
});

afterEach(async () => {
  toast.dismiss();
  setPlatform(undefined);
  usePrefs.setState(PREFS_DEFAULTS);
  await getRepo().clear();
});

describe("DatenSection: export", () => {
  it("saves every entry as a dated JSON backup", async () => {
    const platform = fakePlatform();
    const { user } = renderSection();
    await screen.findByText("2 Bewerbungen gespeichert.");
    await user.click(screen.getByRole("button", { name: "Sicherung exportieren" }));

    expect(await screen.findByText("2 Bewerbungen exportiert")).toBeInTheDocument();
    const [request] = platform.saveFile.mock.lastCall!;
    expect(request.name).toMatch(/^bewerbungstafel-\d{4}-\d{2}-\d{2}\.json$/);
    expect(request.mime).toBe("application/json");
    expect(JSON.parse(request.contents).bewerbungen.map((b: { firma: string }) => b.firma).sort()).toEqual([
      "Beide",
      "Hier",
    ]);
    // Remembered for the backup reminder on the board.
    expect(usePrefs.getState().letzteSicherung).not.toBeNull();
  });

  it("has nothing to export without entries", async () => {
    await getRepo().clear();
    renderSection();
    await screen.findByText("Keine Bewerbungen gespeichert.");
    expect(screen.getByRole("button", { name: "Sicherung exportieren" })).toBeDisabled();
  });
});

describe("DatenSection: import", () => {
  it("asks first, then merges with the file's version winning", async () => {
    fakePlatform({ name: "b.json", text: serializeBackup(backup) });
    const { user, onEntriesReplaced } = renderSection();
    await screen.findByText("2 Bewerbungen gespeichert.");
    await user.click(screen.getByRole("button", { name: "Sicherung importieren" }));

    const question = await screen.findByRole("alertdialog", { name: "Sicherung importieren?" });
    expect(question).toHaveTextContent("Die Datei enthält 2 Bewerbungen, hier sind 2 Bewerbungen gespeichert.");
    expect(question).toHaveTextContent("1 Bewerbung gibt es an beiden Stellen.");
    expect(within(question).getByRole("button", { name: "Abbrechen" })).toHaveFocus();
    await user.click(within(question).getByRole("button", { name: "Zusammenführen" }));

    expect(await screen.findByText("2 Bewerbungen importiert")).toBeInTheDocument();
    expect(await firmen()).toEqual(["Beide", "Datei", "Hier"]);
    expect((await getRepo().get("Beide"))?.rolle).toBe("neu");
    expect(onEntriesReplaced).not.toHaveBeenCalled();
  });

  it("replaces everything, reports it, and can be undone", async () => {
    fakePlatform({ name: "b.json", text: serializeBackup(backup) });
    const { user, onEntriesReplaced } = renderSection();
    await screen.findByText("2 Bewerbungen gespeichert.");
    await user.click(screen.getByRole("button", { name: "Sicherung importieren" }));
    await user.click(await screen.findByRole("button", { name: "Ersetzen" }));

    expect(await screen.findByText("2 Bewerbungen importiert")).toBeInTheDocument();
    expect(await firmen()).toEqual(["Beide", "Datei"]);
    expect(onEntriesReplaced).toHaveBeenCalledOnce();

    await user.click(screen.getByRole("button", { name: "Rückgängig" }));
    expect(await screen.findByText("Import rückgängig gemacht")).toBeInTheDocument();
    // Undo drops the imported entries again, so an open one must be closed too.
    expect(onEntriesReplaced).toHaveBeenCalledTimes(2);
    expect(await firmen()).toEqual(["Beide", "Hier"]);
    expect((await getRepo().get("Beide"))?.rolle).toBe("alt");
  });

  it("changes nothing when the question is cancelled", async () => {
    fakePlatform({ name: "b.json", text: serializeBackup(backup) });
    const { user } = renderSection();
    await screen.findByText("2 Bewerbungen gespeichert.");
    await user.click(screen.getByRole("button", { name: "Sicherung importieren" }));
    await user.click(await screen.findByRole("button", { name: "Abbrechen" }));

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sicherung importieren" })).toHaveFocus();
    expect(await firmen()).toEqual(["Beide", "Hier"]);
  });

  it.each([
    ["not a backup", "{kaputt", "Diese Datei ist keine Sicherung der Bewerbungstafel."],
    ["from a newer version", JSON.stringify({ ...backup, version: 2 }), "Diese Sicherung stammt aus einer neueren Version."],
    ["damaged", JSON.stringify({ ...backup, bewerbungen: [{}] }), "Diese Sicherung ist beschädigt oder unvollständig."],
    ["empty", serializeBackup(makeExport([])), "Diese Sicherung enthält keine Bewerbungen."],
  ])("refuses a file that is %s and says why", async (_, text, message) => {
    fakePlatform({ name: "x.json", text });
    const { user } = renderSection();
    await screen.findByText("2 Bewerbungen gespeichert.");
    await user.click(screen.getByRole("button", { name: "Sicherung importieren" }));

    expect(await screen.findByText(new RegExp(`^${message}`))).toBeInTheDocument();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(await firmen()).toEqual(["Beide", "Hier"]);
  });

  it("does nothing when the picker is cancelled", async () => {
    const platform = fakePlatform(null);
    const { user } = renderSection();
    await screen.findByText("2 Bewerbungen gespeichert.");
    await user.click(screen.getByRole("button", { name: "Sicherung importieren" }));
    expect(platform.openFile).toHaveBeenCalledWith(".json,application/json");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(await firmen()).toEqual(["Beide", "Hier"]);
  });
});

describe("DatenSection: delete all", () => {
  it("deletes every entry after confirming, keeps focus in the dialog, and can be undone", async () => {
    const { user, onEntriesReplaced } = renderSection();
    await screen.findByText("2 Bewerbungen gespeichert.");
    await user.click(screen.getByRole("button", { name: "Alle Bewerbungen löschen" }));

    const confirm = await screen.findByRole("alertdialog", { name: "Alle 2 Bewerbungen löschen?" });
    expect(within(confirm).getByRole("button", { name: "Abbrechen" })).toHaveFocus();
    await user.click(within(confirm).getByRole("button", { name: "Alles löschen" }));

    expect(await screen.findByText("2 Bewerbungen gelöscht")).toBeInTheDocument();
    expect(await screen.findByText("Keine Bewerbungen gespeichert.")).toHaveFocus();
    expect(screen.getByRole("button", { name: "Alle Bewerbungen löschen" })).toBeDisabled();
    expect(onEntriesReplaced).toHaveBeenCalledOnce();

    await user.click(screen.getByRole("button", { name: "Rückgängig" }));
    expect(await screen.findByText("Bewerbungen wiederhergestellt")).toBeInTheDocument();
    expect(await firmen()).toEqual(["Beide", "Hier"]);
  });

  it("reports a storage failure and keeps the entries", async () => {
    const { user, onEntriesReplaced } = renderSection();
    await screen.findByText("2 Bewerbungen gespeichert.");
    await user.click(screen.getByRole("button", { name: "Alle Bewerbungen löschen" }));
    getDB().close({ disableAutoOpen: true });
    try {
      await user.click(await screen.findByRole("button", { name: "Alles löschen" }));
      expect(await screen.findByText(/konnten nicht gelöscht werden/)).toBeInTheDocument();
      expect(onEntriesReplaced).not.toHaveBeenCalled();
    } finally {
      await getDB().open();
    }
    expect(await firmen()).toEqual(["Beide", "Hier"]);
  });
});
