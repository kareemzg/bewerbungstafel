import { describe, expect, it } from "vitest";
import { makeBewerbung, makeExport } from "@/shared/data/test-utils";
import { backupFileName, mergeSummary, parseBackup, serializeBackup } from "./backup";

describe("backupFileName", () => {
  it("uses the local date with leading zeros", () => {
    expect(backupFileName(new Date(2026, 0, 5, 23, 59))).toBe("bewerbungstafel-2026-01-05.json");
  });
});

describe("parseBackup", () => {
  const file = makeExport([makeBewerbung({ firma: "Acme" })]);

  it("round-trips an exported file", () => {
    expect(parseBackup(serializeBackup(file))).toEqual({ ok: true, file });
  });

  it.each([
    ["not JSON", "{kaputt", "keinJson"],
    ["JSON of another app", JSON.stringify({ app: "andere", version: 1 }), "fremd"],
    ["a JSON array", "[]", "fremd"],
    ["a newer version", JSON.stringify({ ...file, version: 2 }), "neuer"],
    ["a broken entry", JSON.stringify({ ...file, bewerbungen: [{ id: "x" }] }), "defekt"],
    ["a missing list", JSON.stringify({ app: "bewerbungstafel", version: 1 }), "defekt"],
  ])("rejects %s", (_, text, error) => {
    expect(parseBackup(text)).toEqual({ ok: false, error });
  });
});

describe("mergeSummary", () => {
  it("counts the entries in the file, here, and in both", () => {
    const file = makeExport([makeBewerbung({ firma: "A" }), makeBewerbung({ firma: "B" })]);
    expect(mergeSummary(file, ["B", "C", "D"])).toEqual({ inDatei: 2, vorhanden: 3, gemeinsam: 1 });
  });
});
