import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HilfeArtikel } from "./hilfe-artikel";

describe("HilfeArtikel", () => {
  it("titles the page from its topic and shows the text", () => {
    render(<HilfeArtikel seite="anzeigen">Inhalt</HilfeArtikel>);
    expect(screen.getByRole("heading", { level: 1, name: "Anzeigen übernehmen" })).toBeInTheDocument();
    expect(screen.getByText("Mit einem Lesezeichen die Daten einer Stellenanzeige ins Formular holen.")).toBeInTheDocument();
    expect(screen.getByText("Inhalt")).toBeInTheDocument();
  });

  it("leads on to the next topic", () => {
    render(<HilfeArtikel seite="anzeigen">Inhalt</HilfeArtikel>);
    expect(screen.getByRole("link", { name: "Aufs Gespräch vorbereiten" })).toHaveAttribute(
      "href",
      "/hilfe/vorbereitung",
    );
  });

  it("has no next topic on the last page", () => {
    render(<HilfeArtikel seite="daten">Inhalt</HilfeArtikel>);
    expect(screen.queryByText("Nächstes Thema")).not.toBeInTheDocument();
  });
});
