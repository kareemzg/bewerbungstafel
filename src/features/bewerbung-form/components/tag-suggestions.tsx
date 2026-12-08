"use client";

import { useEffect, useId, useRef } from "react";
import { Plus } from "lucide-react";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/utils";

const t = messages.form.tags;

const CHIP =
  "inline-flex h-6 max-w-full items-center gap-1 rounded-md border border-dashed border-input px-2 text-xs font-medium text-foreground hover:bg-muted";

type TagSuggestionsProps = {
  suggestions: readonly string[];
  /** Tags already in the list; their suggestions are hidden. */
  value: readonly string[];
  /** Adds tags the way typing does (comma-separated), so limits and announcements stay the same. */
  onAdd: (raw: string) => void;
  /** Focus goes here once no suggestion is left. */
  onEmpty: () => void;
};

/** Tags offered from outside (a job ad), added one by one or all at once, never on their own. */
export function TagSuggestions({ suggestions, value, onAdd, onEmpty }: TagSuggestionsProps) {
  const labelId = useId();
  const list = useRef<HTMLUListElement>(null);
  // The clicked chip disappears: focus moves to the one that takes its place, so adding several works by keyboard.
  const focusNext = useRef<number | null>(null);
  const present = new Set(value.map((tag) => tag.toLowerCase()));
  const open = suggestions.filter((s) => !present.has(s.toLowerCase()));

  useEffect(() => {
    const index = focusNext.current;
    if (index === null) return;
    focusNext.current = null;
    const buttons = list.current?.querySelectorAll("button");
    const target = buttons?.[Math.min(index, buttons.length - 1)];
    if (target) target.focus();
    else onEmpty();
  });

  if (open.length === 0) return null;

  const add = (raw: string, index: number) => {
    focusNext.current = index;
    onAdd(raw);
  };

  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-1.5">
      <p id={labelId} className="text-xs text-muted-foreground">
        {t.vorschlaege}
      </p>
      <ul ref={list} className="flex flex-wrap gap-1.5">
        {open.map((tag, i) => (
          <li key={tag} className="flex max-w-full">
            <button type="button" className={CHIP} aria-label={t.vorschlagAdd(tag)} onClick={() => add(tag, i)}>
              <Plus aria-hidden className="size-3 shrink-0 text-muted-foreground" />
              <span className="truncate">{tag}</span>
            </button>
          </li>
        ))}
        {open.length > 1 && (
          <li className="flex">
            <button
              type="button"
              className={cn(CHIP, "border-transparent text-muted-foreground hover:text-foreground")}
              onClick={() => add(open.join(","), 0)}
            >
              {t.alleAdd}
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
