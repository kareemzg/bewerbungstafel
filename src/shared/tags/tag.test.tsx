import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TagList } from "./tag";

describe("TagList", () => {
  it("lists stack tags as they are", () => {
    render(<TagList tags={["React", "TypeScript"]} variant="stack" />);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((i) => i.textContent)).toEqual(["React", "TypeScript"]);
  });

  it("names gaps as gaps for screen readers, not only by style", () => {
    render(<TagList tags={["GraphQL"]} variant="luecke" />);
    expect(screen.getByRole("listitem")).toHaveTextContent("Lücke: GraphQL");
  });
});
