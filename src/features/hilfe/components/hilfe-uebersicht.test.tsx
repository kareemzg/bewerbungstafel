import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HilfeUebersicht } from "./hilfe-uebersicht";

describe("HilfeUebersicht", () => {
  it("links every topic with its summary", () => {
    render(<HilfeUebersicht />);
    expect(screen.getByRole("heading", { level: 1, name: "Hilfe" })).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /Anzeigen übernehmen/ });
    expect(link).toHaveAttribute("href", "/hilfe/anzeigen");
    expect(link).toHaveTextContent("Mit einem Lesezeichen die Daten einer Stellenanzeige ins Formular holen.");
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });

  it("offers the onboarding walk-through", () => {
    render(<HilfeUebersicht />);
    expect(screen.getByRole("link", { name: "Einführung ansehen" })).toHaveAttribute("href", "/willkommen");
  });
});
