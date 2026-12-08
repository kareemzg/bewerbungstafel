import { afterEach, describe, expect, it, vi } from "vitest";
import { closeOverlay, openOverlay, restoreOverlay, returnFocus } from "./navigation";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("overlay navigation", () => {
  it("pushes the overlay hash and announces it", () => {
    const onChange = vi.fn();
    window.addEventListener("hashchange", onChange);
    const length = window.history.length;

    openOverlay({ kind: "neu" });

    expect(window.location.hash).toBe("#neu");
    expect(window.history.length).toBe(length + 1);
    expect(onChange).toHaveBeenCalledTimes(1);
    window.removeEventListener("hashchange", onChange);
  });

  it("closes a pushed overlay by going back", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => undefined);
    openOverlay({ kind: "bearbeiten", id: "a" });
    closeOverlay();
    expect(back).toHaveBeenCalledTimes(1);
    back.mockRestore();
  });

  it("closes a directly loaded overlay by replacing the hash, never leaving the site", () => {
    window.history.replaceState(null, "", "/#neu");
    const back = vi.spyOn(window.history, "back");
    closeOverlay();
    expect(back).not.toHaveBeenCalled();
    expect(window.location.hash).toBe("");
    back.mockRestore();
  });

  it("switches between overlays without adding history entries", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => undefined);
    const length = window.history.length;
    openOverlay({ kind: "vorbereitung", id: "a" });
    openOverlay({ kind: "bearbeiten", id: "a" });
    expect(window.location.hash).toBe("#bearbeiten/a");
    expect(window.history.length).toBe(length + 1);
    closeOverlay();
    expect(back).toHaveBeenCalledTimes(1);
    back.mockRestore();
  });

  it("does nothing when no overlay is open", () => {
    const back = vi.spyOn(window.history, "back");
    closeOverlay();
    expect(back).not.toHaveBeenCalled();
    back.mockRestore();
  });

  it("gives focus back to the opener, also after a restored back navigation", () => {
    const opener = document.body.appendChild(document.createElement("button"));
    const field = document.body.appendChild(document.createElement("input"));
    opener.focus();
    openOverlay({ kind: "neu" });
    field.focus();
    window.history.replaceState(null, "", "/");
    restoreOverlay({ kind: "neu" });

    const fallback = vi.fn();
    returnFocus(fallback);
    expect(opener).toHaveFocus();
    expect(fallback).not.toHaveBeenCalled();
    opener.remove();
    field.remove();
  });
});
