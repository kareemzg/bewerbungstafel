import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HilfeLayout } from "./hilfe-layout";

const menu = () => within(screen.getByRole("navigation", { name: "Hilfe-Themen" }));

describe("HilfeLayout", () => {
  it("lists every topic and the overview in the menu", () => {
    render(<HilfeLayout aktuell="daten">Text</HilfeLayout>);
    expect(menu().getAllByRole("link").map((l) => l.textContent)).toEqual([
      "Alle Themen",
      "Bewerbungen eintragen",
      "Übersicht und Filter",
      "Anzeigen übernehmen",
      "Aufs Gespräch vorbereiten",
      "Deine Daten und Sicherungen",
    ]);
  });

  it("marks the open page as current, and only that one", () => {
    render(<HilfeLayout aktuell="daten">Text</HilfeLayout>);
    const aktuell = menu().getByRole("link", { current: "page" });
    expect(aktuell).toHaveTextContent("Deine Daten und Sicherungen");
    expect(aktuell).toHaveAttribute("href", "/hilfe/daten");
    expect(menu().getAllByRole("link", { current: "page" })).toHaveLength(1);
  });

  it("marks the overview as current when no page is open", () => {
    render(<HilfeLayout>Text</HilfeLayout>);
    expect(menu().getByRole("link", { current: "page" })).toHaveAttribute("href", "/hilfe");
  });

  it("puts the content in main, with a skip link to it and a way back to the board", () => {
    render(<HilfeLayout>Text</HilfeLayout>);
    expect(screen.getByRole("main")).toHaveTextContent("Text");
    expect(screen.getByRole("link", { name: "Zum Inhalt springen" })).toHaveAttribute("href", "#inhalt");
    expect(screen.getByRole("main")).toHaveAttribute("id", "inhalt");
    expect(screen.getByRole("link", { name: "Zur Übersicht" })).toHaveAttribute("href", "/");
  });
});
