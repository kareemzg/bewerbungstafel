import { webPlatform } from "./web";

export type SaveFileRequest = { name: string; contents: string; mime: string };
export type PickedFile = { name: string; text: string };

/**
 * Whether the stored entries are protected from being cleared when the device runs low on space:
 * `dauerhaft` yes; `nichtZugesagt` the browser didn't promise it (often its own call, no prompt);
 * `nichtVerfuegbar` the browser can't say.
 */
export type Speicherschutz = "dauerhaft" | "nichtZugesagt" | "nichtVerfuegbar";

/**
 * What differs between the web app and the Electron app. Implemented twice (web now, Electron later),
 * so an interface (code conventions, rule 1).
 */
export interface PlatformAdapter {
  /** Saves a file the user keeps. Resolves false if the user cancelled (the web can't tell, so always true). */
  saveFile(request: SaveFileRequest): Promise<boolean>;
  /**
   * Lets the user pick one file; null if they cancel. Call it straight from the click handler, before
   * any `await`: browsers only open the picker during a user gesture. Not every browser reports a
   * cancel, so the promise may never settle; don't keep UI state waiting on it.
   */
  openFile(accept: string): Promise<PickedFile | null>;
  /** The current protection, without asking. */
  speicherschutz(): Promise<Speicherschutz>;
  /** Asks for protection. Some browsers show a prompt, others decide on their own. Never rejects. */
  speicherSchuetzen(): Promise<Speicherschutz>;
}

let current: PlatformAdapter | undefined;

export function getPlatform(): PlatformAdapter {
  current ??= webPlatform;
  return current;
}

/** Swaps the adapter (tests, and the Electron preload later). */
export function setPlatform(adapter: PlatformAdapter | undefined): void {
  current = adapter;
}
