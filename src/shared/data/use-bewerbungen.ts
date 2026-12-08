"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { getDB } from "@/shared/data/db";
import type { Bewerbung } from "@/shared/data/schema";

/** Live list from IndexedDB; `undefined` while the first read is pending. */
export function useBewerbungen(): Bewerbung[] | undefined {
  return useLiveQuery(() => getDB().bewerbungen.toArray(), []);
}
