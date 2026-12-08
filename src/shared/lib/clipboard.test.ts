import { afterEach, describe, expect, it, vi } from "vitest";
import { copyText } from "./clipboard";

afterEach(() => {
  vi.unstubAllGlobals();
});

const stubClipboard = (clipboard: Partial<Clipboard> | undefined) =>
  vi.stubGlobal("navigator", { ...navigator, clipboard });

describe("copyText", () => {
  it("writes the text and reports success", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard({ writeText });
    await expect(copyText("Hallo")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("Hallo");
  });

  it("reports failure when the browser refuses", async () => {
    stubClipboard({ writeText: vi.fn().mockRejectedValue(new Error("denied")) });
    await expect(copyText("Hallo")).resolves.toBe(false);
  });

  it("reports failure without a clipboard API (e.g. no secure context)", async () => {
    stubClipboard(undefined);
    await expect(copyText("Hallo")).resolves.toBe(false);
  });
});
