import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusIcon } from "./status-icon";

describe("StatusIcon", () => {
  it("is decorative: it adds nothing to the accessible name next to its label", () => {
    render(
      <button type="button">
        <StatusIcon status="angebot" />
        Angebot
      </button>,
    );
    expect(screen.getByRole("button")).toHaveAccessibleName("Angebot");
  });
});
