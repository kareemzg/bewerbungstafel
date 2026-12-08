import { fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webPlatform } from "./web";

function picker(): HTMLInputElement {
  const input = document.querySelector<HTMLInputElement>("input[data-file-picker]");
  if (!input) throw new Error("no file picker in the DOM");
  return input;
}

describe("webPlatform.saveFile", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // jsdom has no object URLs: stub the browser boundary.
    URL.createObjectURL = vi.fn(() => "blob:test");
    URL.revokeObjectURL = vi.fn();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("downloads the contents under the given name and frees the URL afterwards", async () => {
    const seen: { download: string; href: string }[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      seen.push({ download: this.download, href: this.href });
    });
    await expect(webPlatform.saveFile({ name: "sicherung.json", contents: "{}", mime: "application/json" })).resolves.toBe(
      true,
    );
    expect(seen).toEqual([{ download: "sicherung.json", href: "blob:test" }]);
    const blob = vi.mocked(URL.createObjectURL).mock.lastCall?.[0] as Blob;
    expect(blob.type).toBe("application/json");
    expect(await blob.text()).toBe("{}");
    expect(document.querySelector("a[download]")).toBeNull();
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });
});

describe("webPlatform.openFile", () => {
  afterEach(() => vi.restoreAllMocks());

  it("opens the picker synchronously and resolves with the chosen file", async () => {
    const click = vi.spyOn(HTMLInputElement.prototype, "click").mockImplementation(() => undefined);
    const result = webPlatform.openFile(".json");
    expect(click).toHaveBeenCalledOnce();
    const input = picker();
    expect(input.accept).toBe(".json");
    fireEvent.change(input, { target: { files: [new File(['{"a":1}'], "backup.json")] } });
    await expect(result).resolves.toEqual({ name: "backup.json", text: '{"a":1}' });
    expect(document.querySelector("input[data-file-picker]")).toBeNull();
  });

  it("resolves null when the user cancels", async () => {
    vi.spyOn(HTMLInputElement.prototype, "click").mockImplementation(() => undefined);
    const result = webPlatform.openFile(".json");
    fireEvent(picker(), new Event("cancel"));
    await expect(result).resolves.toBeNull();
    expect(document.querySelector("input[data-file-picker]")).toBeNull();
  });
});
