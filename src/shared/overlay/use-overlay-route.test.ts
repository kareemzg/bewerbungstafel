import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openOverlay } from "./navigation";
import { useOverlayRoute } from "./use-overlay-route";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("useOverlayRoute", () => {
  it("is null without an overlay hash", () => {
    const { result } = renderHook(() => useOverlayRoute());
    expect(result.current).toBeNull();
  });

  it("follows the hash as overlays open and the browser navigates", () => {
    const { result } = renderHook(() => useOverlayRoute());
    act(() => openOverlay({ kind: "bearbeiten", id: "a/b" }));
    expect(result.current).toEqual({ kind: "bearbeiten", id: "a/b" });

    act(() => {
      window.history.replaceState(null, "", "/");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(result.current).toBeNull();
  });

  it("keeps the same route object while the hash is unchanged", () => {
    window.history.replaceState(null, "", "/#neu");
    const { result, rerender } = renderHook(() => useOverlayRoute());
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});
