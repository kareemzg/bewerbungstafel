import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { getRepo } from "@/shared/data";
import { makeBewerbung } from "@/shared/data/test-utils";
import { useEntrySnapshot } from "./use-entry-snapshot";

afterEach(async () => {
  await getRepo().clear();
});

describe("useEntrySnapshot", () => {
  it("loads the entry once", async () => {
    const entry = makeBewerbung({ firma: "Acme" });
    await getRepo().bulkPut([entry]);
    const { result } = renderHook(() => useEntrySnapshot("Acme"));
    expect(result.current).toEqual({ state: "loading" });
    await waitFor(() => expect(result.current).toEqual({ state: "ready", entry }));
  });

  it("does not follow later changes, so typing is never reset", async () => {
    await getRepo().bulkPut([makeBewerbung({ firma: "Acme", ort: "Köln" })]);
    const { result } = renderHook(() => useEntrySnapshot("Acme"));
    await waitFor(() => expect(result.current.state).toBe("ready"));
    await getRepo().update("Acme", { ort: "Bonn" });
    await new Promise((r) => setTimeout(r, 20));
    expect(result.current).toMatchObject({ entry: { ort: "Köln" } });
  });

  it("reports an unknown id as missing", async () => {
    const { result } = renderHook(() => useEntrySnapshot("weg"));
    await waitFor(() => expect(result.current).toEqual({ state: "missing" }));
  });
});
