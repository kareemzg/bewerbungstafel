import { afterEach, describe, expect, it } from "vitest";
import { isNewShortcut, overlayOpen } from "./shortcut";

function press(init: KeyboardEventInit, target: Element = document.body): KeyboardEvent {
  const e = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
  let seen: KeyboardEvent | undefined;
  target.addEventListener("keydown", (ev) => (seen = ev as KeyboardEvent), { once: true });
  target.dispatchEvent(e);
  return seen!;
}

afterEach(() => {
  document.body.innerHTML = "";
  history.replaceState(null, "", "#");
});

describe("isNewShortcut", () => {
  it("accepts a bare n (also with caps lock)", () => {
    expect(isNewShortcut(press({ key: "n" }))).toBe(true);
    expect(isNewShortcut(press({ key: "N" }))).toBe(true);
  });

  it.each([
    ["another key", { key: "m" }],
    ["shift", { key: "N", shiftKey: true }],
    ["cmd", { key: "n", metaKey: true }],
    ["ctrl", { key: "n", ctrlKey: true }],
    ["alt", { key: "n", altKey: true }],
    ["a held key", { key: "n", repeat: true }],
  ])("ignores %s", (_, init) => {
    expect(isNewShortcut(press(init))).toBe(false);
  });

  it.each([
    ["a text field", "<input />"],
    ["a text area", "<textarea></textarea>"],
    ["an editable block", "<div contenteditable='true'></div>"],
    ["a closed select (typeahead)", "<button role='combobox'></button>"],
    ["an open listbox", "<div role='listbox'><div role='option' tabindex='0'></div></div>"],
    ["a menu item", "<div role='menu'><div role='menuitemradio' tabindex='0'></div></div>"],
  ])("ignores typing in %s", (_, html) => {
    document.body.innerHTML = html;
    const target = document.body.querySelector("[role=option],[role=menuitemradio]") ?? document.body.firstElementChild!;
    expect(isNewShortcut(press({ key: "n" }, target))).toBe(false);
  });
});

describe("overlayOpen", () => {
  it("is false on the plain board", () => {
    expect(overlayOpen()).toBe(false);
  });

  it("is true for an overlay hash or an open modal", () => {
    history.replaceState(null, "", "#einstellungen");
    expect(overlayOpen()).toBe(true);
    history.replaceState(null, "", "#");
    document.body.innerHTML = "<div role='dialog'></div>";
    expect(overlayOpen()).toBe(true);
  });
});
