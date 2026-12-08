import { overlayHash, parseOverlayHash, type OverlayRoute } from "./route";

/**
 * Opening an overlay pushes a history entry, so the browser back button closes it.
 * `pushedEntry` says whether the entry behind the current one is the board; only then may
 * closing use `history.back()`. After a direct load of `/#neu` the entry behind could be
 * another site, so closing replaces the hash instead.
 *
 * The hash is written with the native history API (Next.js integrates these calls) and a
 * synthetic `hashchange` tells subscribers, because pushState itself fires no event.
 */
let pushedEntry = false;
let ownChange = false;
/** The control that opened the overlay, to give focus back on close. */
let opener: HTMLElement | null = null;

const overlayOpen = () => parseOverlayHash(window.location.hash) !== null;

function notify(): void {
  ownChange = true;
  window.dispatchEvent(new HashChangeEvent("hashchange"));
  ownChange = false;
}

// Back, forward or a typed hash: an overlay hash reached that way always has the board behind it.
if (typeof window !== "undefined") {
  window.addEventListener("hashchange", () => {
    if (!ownChange) pushedEntry = overlayOpen();
  });
}

const urlWithoutHash = () => window.location.pathname + window.location.search;

function show(route: OverlayRoute): void {
  const hash = overlayHash(route);
  if (window.location.hash === hash) return;
  if (overlayOpen()) {
    window.history.replaceState(null, "", hash);
  } else {
    window.history.pushState(null, "", hash);
    pushedEntry = true;
  }
  notify();
}

export function openOverlay(route: OverlayRoute): void {
  // Captured here, in the click, because an overlay may focus its first field as soon as it mounts.
  if (!overlayOpen() && document.activeElement instanceof HTMLElement) opener = document.activeElement;
  show(route);
}

/** Puts back the hash of an overlay that is still on screen (browser back with unsaved input). */
export function restoreOverlay(route: OverlayRoute): void {
  show(route);
}

export function closeOverlay(): void {
  if (!overlayOpen()) return;
  if (pushedEntry) {
    pushedEntry = false;
    window.history.back();
    return;
  }
  window.history.replaceState(null, "", urlWithoutHash());
  notify();
}

/**
 * Gives focus back after an overlay closed: to the opener if it still exists, else to another
 * open dialog (e.g. the entry's detail on phones), else to `fallback`. Taps on iOS don't focus
 * buttons, so the opener is often missing.
 */
export function returnFocus(fallback: () => void): void {
  const target = opener;
  opener = null;
  if (target?.isConnected && target !== document.body) {
    target.focus();
    return;
  }
  requestAnimationFrame(() => {
    if (document.activeElement && document.activeElement !== document.body) return;
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
    if (dialog) dialog.focus();
    else fallback();
  });
}
