import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useNow } from "./use-now";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-11-30T12:00:00.000Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useNow", () => {
  it("returns the current time and refreshes it on every interval", () => {
    const { result } = renderHook(() => useNow(1000));
    expect(result.current.toISOString()).toBe("2026-11-30T12:00:00.000Z");

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.toISOString()).toBe("2026-11-30T12:00:01.000Z");
  });

  it("keeps the same value between intervals", () => {
    const { result } = renderHook(() => useNow(60_000));
    const first = result.current;
    act(() => vi.advanceTimersByTime(30_000));
    expect(result.current).toBe(first);
  });
});
