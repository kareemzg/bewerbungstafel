import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster, toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRepo } from "@/shared/data";
import { makeBewerbung } from "@/shared/data/test-utils";
import { setPlatform } from "@/shared/platform";
import { installFakePlatform } from "@/shared/platform/test-utils";
import { PREFS_DEFAULTS, usePrefs } from "@/shared/preferences/store";
import { SicherungHinweis } from "./sicherung-hinweis";

const now = new Date("2026-12-20T12:00:00.000Z");
const alt = "2026-12-01T12:00:00.000Z";

afterEach(async () => {
  toast.dismiss();
  setPlatform(undefined);
  usePrefs.setState(PREFS_DEFAULTS);
  await getRepo().clear();
});

async function renderHinweis(ids: string[] = ["Elbwerk"]) {
  await getRepo().bulkPut(ids.map((id) => makeBewerbung({ firma: id, id, erstelltAm: alt, geaendertAm: alt })));
  const platform = installFakePlatform();
  const onDone = vi.fn();
  render(
    <>
      <SicherungHinweis now={now} onDone={onDone} />
      <Toaster />
    </>,
  );
  return { user: userEvent.setup(), platform, onDone };
}

describe("SicherungHinweis", () => {
  it("reminds about a first backup once the interval has passed", async () => {
    await renderHinweis();
    expect(await screen.findByText("Du hast deine Bewerbungen noch nie als Datei gesichert.")).toBeInTheDocument();
  });

  it("says how old the last backup is", async () => {
    usePrefs.setState({ letzteSicherung: "2026-11-30T12:00:00.000Z" });
    await renderHinweis();
    expect(await screen.findByText("Deine letzte Sicherung ist 20 Tage her.")).toBeInTheDocument();
  });

  it("saves a backup from the notice, then goes away and hands focus back", async () => {
    const { user, platform, onDone } = await renderHinweis();
    await user.click(await screen.findByRole("button", { name: "Jetzt sichern" }));
    expect(await screen.findByText("1 Bewerbung exportiert")).toBeInTheDocument();
    expect(platform.saveFile).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Jetzt sichern" })).not.toBeInTheDocument();
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("waits three days after Später", async () => {
    const { user, onDone } = await renderHinweis();
    await user.click(await screen.findByRole("button", { name: "Später" }));
    expect(usePrefs.getState().erinnerungPausiertBis).toBe("2026-12-23T12:00:00.000Z");
    expect(screen.queryByRole("button", { name: "Später" })).not.toBeInTheDocument();
    expect(onDone).toHaveBeenCalledOnce();
  });

  it.each([
    ["only demo entries are there", () => renderHinweis(["demo-1"])],
    [
      "reminders are off",
      () => {
        usePrefs.setState({ erinnerung: "aus" });
        return renderHinweis();
      },
    ],
  ])("stays away when %s", async (_, arrange) => {
    await arrange();
    // Nothing appears, so wait for the stored entries to have loaded before checking that.
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(screen.queryByRole("button", { name: "Jetzt sichern" })).not.toBeInTheDocument();
  });
});
