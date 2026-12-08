import { act, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster, toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRepo } from "@/shared/data";
import { makeBewerbung, makeExport } from "@/shared/data/test-utils";
import { setPlatform, type PickedFile } from "@/shared/platform";
import { installFakePlatform } from "@/shared/platform/test-utils";
import { serializeBackup } from "../lib/backup";
import { useImport } from "./use-import";

const backup = makeExport([makeBewerbung({ firma: "Datei" })]);

/** Platform boundary: the picker hands back the given file (or fails). */
function pickerReturns(result: PickedFile | null | Error) {
  const openFile = vi.fn(() => (result instanceof Error ? Promise.reject(result) : Promise.resolve(result)));
  installFakePlatform({ openFile });
  return openFile;
}

function setup() {
  const onImported = vi.fn();
  const onUndone = vi.fn();
  const hook = renderHook(() => useImport({ onImported, onUndone }), {
    wrapper: ({ children }) => (
      <>
        {children}
        <Toaster />
      </>
    ),
  });
  return { ...hook, onImported, onUndone };
}

afterEach(async () => {
  toast.dismiss();
  setPlatform(undefined);
  await getRepo().clear();
});

describe("useImport", () => {
  it("opens the picker right away, within the click", () => {
    const openFile = pickerReturns(null);
    const { result } = setup();
    act(() => result.current.start());
    expect(openFile).toHaveBeenCalledWith(".json,application/json");
  });

  it("imports into an empty store without asking, and undo calls back", async () => {
    pickerReturns({ name: "b.json", text: serializeBackup(backup) });
    const { result, onImported, onUndone } = setup();
    act(() => result.current.start());

    expect(await screen.findByText("1 Bewerbung importiert")).toBeInTheDocument();
    expect(result.current.question).toBeNull();
    expect(onImported).toHaveBeenCalledWith("zusammenfuehren");

    await userEvent.click(screen.getByRole("button", { name: "Rückgängig" }));
    expect(await screen.findByText("Import rückgängig gemacht")).toBeInTheDocument();
    expect(onUndone).toHaveBeenCalledOnce();
    expect(await getRepo().list()).toEqual([]);
  });

  it("asks when there are entries, and writes only after the answer", async () => {
    await getRepo().bulkPut([makeBewerbung({ firma: "Hier" })]);
    pickerReturns({ name: "b.json", text: serializeBackup(backup) });
    const { result, onImported } = setup();
    act(() => result.current.start());

    await vi.waitFor(() => expect(result.current.question).toEqual({ inDatei: 1, vorhanden: 1, gemeinsam: 0 }));
    expect(onImported).not.toHaveBeenCalled();

    act(() => result.current.answer("ersetzen"));
    expect(result.current.question).toBeNull();
    await vi.waitFor(() => expect(onImported).toHaveBeenCalledWith("ersetzen"));
    expect((await getRepo().list()).map((b) => b.firma)).toEqual(["Datei"]);
  });

  it("forgets the file when the question is dismissed", async () => {
    await getRepo().bulkPut([makeBewerbung({ firma: "Hier" })]);
    pickerReturns({ name: "b.json", text: serializeBackup(backup) });
    const { result, onImported } = setup();
    act(() => result.current.start());
    await vi.waitFor(() => expect(result.current.question).not.toBeNull());

    act(() => result.current.dismiss());
    act(() => result.current.answer("zusammenfuehren"));
    expect(onImported).not.toHaveBeenCalled();
    expect((await getRepo().list()).map((b) => b.firma)).toEqual(["Hier"]);
  });

  it("says so when the file can't be read", async () => {
    pickerReturns(new Error("unreadable"));
    const { result, onImported } = setup();
    act(() => result.current.start());
    expect(await screen.findByText("Der Import hat nicht geklappt. Deine Daten sind unverändert.")).toBeInTheDocument();
    expect(onImported).not.toHaveBeenCalled();
  });
});
