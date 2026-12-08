import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Status } from "@/shared/data/schema";
import { safeStorage } from "@/shared/lib/safe-storage";

export type Ansicht = "liste" | "kanban";

type UiState = {
  /** Empty set = show all. */
  filter: ReadonlySet<Status>;
  /** Application shown in the detail dialog (small screens) or docked panel (large screens). */
  selectedId: string | null;
  ansicht: Ansicht;
  setFilter: (statuses: Iterable<Status>) => void;
  select: (id: string | null) => void;
  setAnsicht: (a: Ansicht) => void;
};

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      filter: new Set<Status>(),
      selectedId: null,
      ansicht: "liste",
      // Changing the filter closes the detail, so a selected entry never lingers outside the filter.
      setFilter: (statuses) => set({ filter: new Set(statuses), selectedId: null }),
      select: (selectedId) => set({ selectedId }),
      setAnsicht: (ansicht) => set({ ansicht }),
    }),
    {
      name: "bt-ui",
      storage: safeStorage(),
      // Only the view preference survives reloads; filters and selection start fresh.
      partialize: (s) => ({ ansicht: s.ansicht }),
      skipHydration: true,
    },
  ),
);
