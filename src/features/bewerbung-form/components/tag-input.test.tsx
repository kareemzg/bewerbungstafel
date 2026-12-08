import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TagInput } from "./tag-input";

function Harness({ initial = [], suggestions }: { initial?: string[]; suggestions?: string[] }) {
  const [tags, setTags] = useState(initial);
  return (
    <>
      <label htmlFor="stack">Stack</label>
      <TagInput
        id="stack"
        aria-invalid={false}
        value={tags}
        onChange={setTags}
        onBlur={() => undefined}
        variant="stack"
        listLabel="Stack"
        suggestions={suggestions}
      />
      <div data-testid="value">{tags.join("|")}</div>
    </>
  );
}

const value = () => screen.getByTestId("value").textContent;
const input = () => screen.getByRole("textbox", { name: "Stack" });

describe("TagInput", () => {
  it("adds a tag with Enter and with a comma", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(input(), "React{Enter}Vue,");
    expect(value()).toBe("React|Vue");
    expect(input()).toHaveValue("");
    expect(screen.getByRole("list", { name: "Stack" })).toHaveTextContent("ReactVue");
  });

  it("splits a pasted list", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(input());
    await user.paste("TypeScript; Node\nCSS");
    expect(value()).toBe("TypeScript|Node|CSS");
  });

  it("blocks duplicates and says so", async () => {
    const user = userEvent.setup();
    render(<Harness initial={["React"]} />);
    await user.type(input(), "react{Enter}");
    expect(value()).toBe("React");
    expect(screen.getByRole("status")).toHaveTextContent("react ist schon in der Liste");
  });

  it("removes the last tag with Backspace in the empty input", async () => {
    const user = userEvent.setup();
    render(<Harness initial={["React", "Vue"]} />);
    await user.type(input(), "{Backspace}");
    expect(value()).toBe("React");
    expect(screen.getByRole("status")).toHaveTextContent("Vue entfernt");
  });

  it("removes a tag with its button and keeps focus in the field", async () => {
    const user = userEvent.setup();
    render(<Harness initial={["React", "Vue"]} />);
    await user.click(screen.getByRole("button", { name: "React entfernen" }));
    expect(value()).toBe("Vue");
    expect(input()).toHaveFocus();
  });

  it("keeps a typed tag when the field loses focus", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(input(), "Svelte");
    await user.tab();
    expect(value()).toBe("Svelte");
  });

  describe("with suggestions", () => {
    const suggestionGroup = () => screen.queryByRole("group", { name: "Vorschläge aus der Anzeige" });

    it("offers only what is not in the list yet, ignoring case", () => {
      render(<Harness initial={["react"]} suggestions={["React", "TypeScript", "Docker"]} />);
      expect(screen.queryByRole("button", { name: "React hinzufügen" })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "TypeScript hinzufügen" })).toBeInTheDocument();
    });

    it("adds a suggestion on click, says so, and moves focus to the next one", async () => {
      const user = userEvent.setup();
      render(<Harness suggestions={["React", "TypeScript", "Docker"]} />);
      await user.click(screen.getByRole("button", { name: "TypeScript hinzufügen" }));

      expect(value()).toBe("TypeScript");
      expect(screen.getByRole("status")).toHaveTextContent("TypeScript hinzugefügt");
      expect(screen.getByRole("button", { name: "Docker hinzufügen" })).toHaveFocus();
    });

    it("adds all at once and hands focus back to the field", async () => {
      const user = userEvent.setup();
      render(<Harness initial={["Vue.js"]} suggestions={["React", "Docker"]} />);
      await user.click(screen.getByRole("button", { name: "Alle hinzufügen" }));

      expect(value()).toBe("Vue.js|React|Docker");
      expect(suggestionGroup()).not.toBeInTheDocument();
      expect(input()).toHaveFocus();
    });

    it("lets a removed tag be suggested again", async () => {
      const user = userEvent.setup();
      render(<Harness suggestions={["React"]} />);
      await user.click(screen.getByRole("button", { name: "React hinzufügen" }));
      expect(suggestionGroup()).not.toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "React entfernen" }));
      expect(screen.getByRole("button", { name: "React hinzufügen" })).toBeInTheDocument();
    });
  });
});
