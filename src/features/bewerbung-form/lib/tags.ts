import { LIMITS } from "@/shared/data/schema";

/** Commas, semicolons and line breaks separate tags, when typed and when pasted. */
export const TAG_SEPARATOR = /[,;\n]/;

export type AddTagsResult = {
  tags: string[];
  added: string[];
  /** Already in the list (compared case-insensitively). */
  duplicates: string[];
  /** Dropped because the list is full. */
  overLimit: string[];
};

/** Splits typed or pasted text on commas, semicolons and line breaks. */
export function splitTags(raw: string): string[] {
  return raw
    .split(TAG_SEPARATOR)
    .map((t) => t.trim().slice(0, LIMITS.tag))
    .filter(Boolean);
}

/** Adds the tags in `raw` to `existing`, keeping the existing spelling of duplicates. */
export function addTags(existing: readonly string[], raw: string): AddTagsResult {
  const seen = new Set(existing.map((t) => t.toLowerCase()));
  const result: AddTagsResult = { tags: [...existing], added: [], duplicates: [], overLimit: [] };
  for (const tag of splitTags(raw)) {
    const key = tag.toLowerCase();
    if (seen.has(key)) {
      result.duplicates.push(tag);
      continue;
    }
    if (result.tags.length >= LIMITS.tags) {
      result.overLimit.push(tag);
      continue;
    }
    seen.add(key);
    result.tags.push(tag);
    result.added.push(tag);
  }
  return result;
}
