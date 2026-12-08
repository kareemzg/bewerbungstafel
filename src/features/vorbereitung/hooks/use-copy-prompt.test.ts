import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCopyPrompt } from "./use-copy-prompt";

const field = { current: null };

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("useCopyPrompt", () => {
  it("shows the copied state for two seconds", async () => {
    const { result } = renderHook(() => useCopyPrompt("Prompt", field));
    await act(() => result.current.copy());
    expect(result.current.copied).toBe(true);

    act(() => vi.advanceTimersByTime(1999));
    expect(result.current.copied).toBe(true);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.copied).toBe(false);
  });

  it("clears the timer when unmounted while showing the copied state", async () => {
    const { result, unmount } = renderHook(() => useCopyPrompt("Prompt", field));
    await act(() => result.current.copy());
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
