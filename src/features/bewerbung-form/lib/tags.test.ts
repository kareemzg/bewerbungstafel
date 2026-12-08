import { describe, expect, it } from "vitest";
import { LIMITS } from "@/shared/data/schema";
import { addTags, splitTags } from "./tags";

describe("splitTags", () => {
  it("splits on commas, semicolons and line breaks and trims", () => {
    expect(splitTags(" React, TypeScript;Node\nCSS ,, ")).toEqual(["React", "TypeScript", "Node", "CSS"]);
  });

  it("cuts tags to the maximum length", () => {
    expect(splitTags("x".repeat(80))[0]).toHaveLength(LIMITS.tag);
  });
});

describe("addTags", () => {
  it("appends new tags in order", () => {
    expect(addTags(["React"], "Vue, Svelte")).toMatchObject({
      tags: ["React", "Vue", "Svelte"],
      added: ["Vue", "Svelte"],
    });
  });

  it("blocks case-insensitive duplicates and keeps the existing spelling", () => {
    const result = addTags(["TypeScript"], "typescript, React, react");
    expect(result.tags).toEqual(["TypeScript", "React"]);
    expect(result.duplicates).toEqual(["typescript", "react"]);
  });

  it("stops at the limit", () => {
    const full = Array.from({ length: LIMITS.tags - 1 }, (_, i) => `t${i}`);
    const result = addTags(full, "a, b");
    expect(result.tags).toHaveLength(LIMITS.tags);
    expect(result.overLimit).toEqual(["b"]);
  });

  it("does not change the input list", () => {
    const existing = ["React"];
    addTags(existing, "Vue");
    expect(existing).toEqual(["React"]);
  });
});
