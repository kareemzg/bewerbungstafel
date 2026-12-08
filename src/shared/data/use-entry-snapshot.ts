"use client";

import { useEffect, useState } from "react";
import { getRepo } from "@/shared/data";
import type { Bewerbung } from "@/shared/data/schema";

export type EntrySnapshot = { state: "loading" } | { state: "ready"; entry: Bewerbung } | { state: "missing" };

/**
 * Reads the entry once when an overlay opens. Deliberately not a live query: a change made
 * elsewhere must not reset what the user is typing.
 */
export function useEntrySnapshot(id: string): EntrySnapshot {
  const [snapshot, setSnapshot] = useState<EntrySnapshot>({ state: "loading" });
  useEffect(() => {
    let live = true;
    getRepo()
      .get(id)
      .catch(() => undefined)
      .then((entry) => {
        if (live) setSnapshot(entry ? { state: "ready", entry } : { state: "missing" });
      });
    return () => {
      live = false;
    };
  }, [id]);
  return snapshot;
}
