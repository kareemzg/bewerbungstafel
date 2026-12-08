import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HILFE_MDX } from "./mdx";

const A = HILFE_MDX.a as (props: React.ComponentProps<"a">) => React.ReactNode;

describe("HILFE_MDX links", () => {
  it("keeps links inside the app in the same tab", () => {
    render(<A href="/hilfe/daten">Sicherung</A>);
    const link = screen.getByRole("link", { name: "Sicherung" });
    expect(link).toHaveAttribute("href", "/hilfe/daten");
    expect(link).not.toHaveAttribute("target");
  });

  it("opens other sites in a new tab and says so", () => {
    render(<A href="https://example.org">Beispiel</A>);
    const link = screen.getByRole("link", { name: "Beispiel (öffnet in neuem Tab)" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
