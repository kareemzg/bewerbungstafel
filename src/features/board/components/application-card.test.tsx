import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { buildDemoData } from "@/shared/data/demo";
import { DETAIL_ID } from "@/features/board/lib/dom";
import { ApplicationCard } from "./application-card";

const now = new Date("2026-11-30T12:00:00.000Z");
const nordlicht = buildDemoData(now)[0]!;

describe("ApplicationCard", () => {
  it("is a button named by firma and rolle, described by its status", () => {
    render(<ApplicationCard app={nordlicht} selected={false} onOpen={() => undefined} modal now={now} />);
    const card = screen.getByRole("button", { name: /Nordlicht Software GmbH, Senior Frontend Engineer/ });
    expect(card).toHaveAccessibleDescription(/Gespräch vereinbart/);
  });

  it("calls onOpen with its id when activated", async () => {
    const opened: string[] = [];
    render(<ApplicationCard app={nordlicht} selected={false} onOpen={(id) => opened.push(id)} modal now={now} />);
    await userEvent.click(screen.getByRole("button", { name: /Nordlicht/ }));
    expect(opened).toEqual([nordlicht.id]);
  });

  it("announces a dialog on small screens and controls the docked panel on large ones", () => {
    const { rerender } = render(
      <ApplicationCard app={nordlicht} selected={false} onOpen={() => undefined} modal now={now} />,
    );
    const card = screen.getByRole("button", { name: /Nordlicht/ });
    expect(card).toHaveAttribute("aria-expanded", "false");
    expect(card).toHaveAttribute("aria-haspopup", "dialog");

    rerender(<ApplicationCard app={nordlicht} selected onOpen={() => undefined} modal={false} now={now} />);
    expect(card).toHaveAttribute("aria-expanded", "true");
    expect(card).toHaveAttribute("aria-controls", DETAIL_ID);
    expect(card).not.toHaveAttribute("aria-haspopup");
  });
});
