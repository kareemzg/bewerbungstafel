import { parseOverlayHash } from "@/shared/overlay";

/**
 * Where a bare letter belongs to the control: typing, and Radix typeahead in selects and menus
 * (status "Noch nicht beworben" starts with N).
 */
const OWNS_LETTERS = [
  "input",
  "textarea",
  "select",
  "[contenteditable]:not([contenteditable='false'])",
  "[role=combobox]",
  "[role=listbox]",
  "[role=option]",
  "[role=menu]",
  "[role^=menuitem]",
].join(",");

type KeyLike = Pick<
  KeyboardEvent,
  "key" | "repeat" | "altKey" | "ctrlKey" | "metaKey" | "shiftKey" | "isComposing" | "defaultPrevented" | "target"
>;

/** A plain `n` press that nothing else wants. */
export function isNewShortcut(e: KeyLike): boolean {
  if (e.key.toLowerCase() !== "n") return false;
  if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing || e.defaultPrevented) return false;
  return !(e.target instanceof Element && e.target.closest(OWNS_LETTERS));
}

/** Any overlay route or modal (detail dialog, confirmations) is open: the board isn't in charge. */
export function overlayOpen(doc: Document = document): boolean {
  return parseOverlayHash(doc.location.hash) !== null || doc.querySelector("[role=dialog],[role=alertdialog]") !== null;
}
