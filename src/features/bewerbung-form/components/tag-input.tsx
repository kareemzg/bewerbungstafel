"use client";

import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { messages } from "@/shared/i18n";
import { Tag, type TagVariant } from "@/shared/tags/tag";
import { LIMITS } from "@/shared/data/schema";
import { addTags, TAG_SEPARATOR, type AddTagsResult } from "../lib/tags";
import type { ControlProps } from "./form-field";
import { TagSuggestions } from "./tag-suggestions";

const t = messages.form.tags;

function announce({ added, duplicates, overLimit }: AddTagsResult): string {
  const parts = [
    added.length > 0 && t.added(added.join(", ")),
    duplicates.length > 0 && t.exists(duplicates.join(", ")),
    overLimit.length > 0 && t.limit(LIMITS.tags),
  ];
  return parts.filter(Boolean).join(" ");
}

type TagInputProps = ControlProps & {
  value: string[];
  onChange: (tags: string[]) => void;
  onBlur: () => void;
  variant: TagVariant;
  /** Accessible name of the chip list. */
  listLabel: string;
  placeholder?: string;
  /** Tags to offer below the field, e.g. from a job ad. */
  suggestions?: readonly string[];
};

/**
 * Text input that turns entries into chips: Enter or comma adds, pasted lists are split,
 * Backspace in the empty input removes the last chip. Changes are announced politely.
 */
export function TagInput({ value, onChange, onBlur, variant, listLabel, placeholder, suggestions, ...control }: TagInputProps) {
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const commit = (raw: string) => {
    setDraft("");
    const result = addTags(value, raw);
    if (result.added.length > 0) onChange(result.tags);
    setStatus(announce(result));
  };

  const remove = (tag: string) => {
    onChange(value.filter((x) => x !== tag));
    setStatus(t.removed(tag));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const last = value.at(-1);
    if (e.key === "Enter" && draft.trim()) {
      // Cmd/Ctrl+Enter still bubbles up and saves the form, with this tag included.
      if (!e.metaKey && !e.ctrlKey) e.preventDefault();
      commit(draft);
      return;
    }
    if (e.key === "Backspace" && draft === "" && last !== undefined) remove(last);
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text");
    if (!TAG_SEPARATOR.test(text)) return;
    e.preventDefault();
    commit(draft + text);
  };

  return (
    <div className="flex flex-col gap-2">
      <Input
        {...control}
        ref={inputRef}
        value={draft}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="enter"
        className="h-9"
        // Mobile keyboards often send no usable keydown for ",", so separators are caught here too.
        onChange={(e) => (TAG_SEPARATOR.test(e.target.value) ? commit(e.target.value) : setDraft(e.target.value))}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onBlur={() => {
          if (draft.trim()) commit(draft);
          onBlur();
        }}
      />
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label={listLabel}>
          {value.map((tag) => (
            <li key={tag} className="flex max-w-full">
              <Tag variant={variant} className="pr-0.5">
                <span className="truncate">{tag}</span>
                <button
                  type="button"
                  onClick={() => {
                    remove(tag);
                    // The button disappears; keep focus in the field instead of dropping it to the page.
                    inputRef.current?.focus();
                  }}
                  aria-label={t.remove(tag)}
                  className="ml-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
                >
                  <X aria-hidden className="size-3.5" />
                </button>
              </Tag>
            </li>
          ))}
        </ul>
      )}
      {suggestions && (
        <TagSuggestions
          suggestions={suggestions}
          value={value}
          onAdd={commit}
          onEmpty={() => inputRef.current?.focus()}
        />
      )}
      <p role="status" className="sr-only">
        {status}
      </p>
    </div>
  );
}
