import type { PickedFile, PlatformAdapter, SaveFileRequest } from "./platform";
import { speicherSchuetzen, speicherschutz } from "./web-storage";

/** Long enough for the browser to start the download before the URL is revoked. */
const REVOKE_DELAY_MS = 10_000;

function saveFile({ name, contents, mime }: SaveFileRequest): Promise<boolean> {
  const url = URL.createObjectURL(new Blob([contents], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.hidden = true;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
  return Promise.resolve(true);
}

function openFile(accept: string): Promise<PickedFile | null> {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;
  input.hidden = true;
  // In the DOM (not detached) so it can be driven in tests and by automation.
  input.dataset.filePicker = "";
  document.body.append(input);
  const result = new Promise<PickedFile | null>((resolve, reject) => {
    input.addEventListener(
      "change",
      () => {
        const file = input.files?.[0];
        input.remove();
        if (!file) return resolve(null);
        file.text().then((text) => resolve({ name: file.name, text }), reject);
      },
      { once: true },
    );
    input.addEventListener(
      "cancel",
      () => {
        input.remove();
        resolve(null);
      },
      { once: true },
    );
  });
  // Synchronously, inside the caller's click: the browser only opens the picker during a user gesture.
  input.click();
  return result;
}

export const webPlatform: PlatformAdapter = { saveFile, openFile, speicherschutz, speicherSchuetzen };
