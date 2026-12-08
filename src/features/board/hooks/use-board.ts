import { useCallback, useEffect, useMemo, useState } from "react";
import { isDemoId } from "@/shared/data/demo";
import { useBewerbungen } from "@/shared/data/use-bewerbungen";
import { useMediaQuery } from "@/shared/hooks/use-media-query";
import { countByStatus, counters, visibleApplications } from "@/features/board/lib/logic";
import { useUi } from "@/features/board/store/ui";

const WIDE_QUERY = "(min-width: 1024px)";

/** Everything the board screen derives from storage, UI state and the viewport. */
export function useBoard() {
  const apps = useBewerbungen();
  const filter = useUi((s) => s.filter);
  const ansichtPref = useUi((s) => s.ansicht);
  const selectedId = useUi((s) => s.selectedId);
  const select = useUi((s) => s.select);
  const isWide = useMediaQuery(WIDE_QUERY);
  // Kanban needs the room; narrow screens always get the list.
  const ansicht = isWide ? ansichtPref : "liste";

  useEffect(() => {
    void useUi.persist.rehydrate();
  }, []);

  // Width comes from CSS (html[data-ansicht]) so the saved view applies before first paint.
  useEffect(() => {
    if (useUi.persist.hasHydrated()) document.documentElement.dataset.ansicht = ansichtPref;
  }, [ansichtPref]);

  // While an entry is open, keep the order it was opened in so an edited card doesn't jump away.
  const [pinnedOrder, setPinnedOrder] = useState<readonly string[]>([]);
  const derived = useMemo(() => {
    if (!apps) return null;
    return {
      total: apps.length,
      visible: visibleApplications(apps, filter, selectedId, pinnedOrder),
      counts: counters(apps),
      byStatus: countByStatus(apps),
      demoIds: apps.map((a) => a.id).filter(isDemoId),
    };
  }, [apps, filter, selectedId, pinnedOrder]);

  const visible = derived?.visible;
  const onOpen = useCallback(
    (id: string) => {
      if (useUi.getState().selectedId === null && visible) setPinnedOrder(visible.map((a) => a.id));
      select(id);
    },
    [visible, select],
  );

  const selected = selectedId ? apps?.find((a) => a.id === selectedId) : undefined;
  const hasData = (derived?.total ?? 0) > 0;
  const showPanel = isWide && hasData && (ansicht === "liste" || selected !== undefined);

  return { derived, selected, ansicht, isWide, hasData, showPanel, onOpen };
}

export type BoardData = NonNullable<ReturnType<typeof useBoard>["derived"]>;
