import { createJSONStorage } from "zustand/middleware";

const noopStorage = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined };

/**
 * localStorage for zustand `persist`, or a no-op store where it is unavailable
 * (private mode, blocked storage, the static prerender): settings then last for the session only.
 */
export function safeStorage() {
  return createJSONStorage(() => {
    try {
      const s = window.localStorage;
      s.getItem("bt-probe");
      return s;
    } catch {
      return noopStorage;
    }
  });
}
