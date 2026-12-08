import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "next-themes";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PREFS_DEFAULTS, usePrefs } from "@/shared/preferences/store";
import { THEME_COLOR, THEME_STORAGE_KEY } from "@/shared/theme/theme";
import { ThemeColorSync } from "@/shared/theme/theme-color-sync";
import { SettingsDialog } from "./settings-dialog";

beforeEach(() => {
  window.history.replaceState(null, "", "#einstellungen");
  document.head.innerHTML = `<meta name="theme-color" content="${THEME_COLOR.light}" media="(prefers-color-scheme: light)">`;
});

afterEach(() => {
  window.history.replaceState(null, "", "/");
  usePrefs.setState(PREFS_DEFAULTS);
  localStorage.clear();
  document.documentElement.className = "";
  document.head.innerHTML = "";
});

function renderDialog() {
  render(
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey={THEME_STORAGE_KEY}>
      <ThemeColorSync />
      <SettingsDialog route={{ kind: "einstellungen" }} onFocusFallback={vi.fn()} onEntriesReplaced={vi.fn()} />
    </ThemeProvider>,
  );
  return userEvent.setup();
}

describe("SettingsDialog", () => {
  it("is a named dialog with its sections", () => {
    renderDialog();
    expect(screen.getByRole("dialog", { name: "Einstellungen" })).toBeInTheDocument();
    for (const name of ["Darstellung", "Daten", "Anzeigen übernehmen", "Tastenkürzel", "Hilfe"]) {
      expect(screen.getByRole("heading", { name })).toBeInTheDocument();
    }
  });

  it("offers System, Hell and Dunkel with System picked by default", () => {
    renderDialog();
    const group = screen.getByRole("radiogroup", { name: "Farbschema" });
    expect(group).toHaveTextContent("SystemHellDunkel");
    expect(screen.getByRole("radio", { name: "System" })).toBeChecked();
  });

  it("applies and saves the picked scheme, browser bar included", async () => {
    const user = renderDialog();
    await user.click(screen.getByRole("radio", { name: "Dunkel" }));
    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute("content", THEME_COLOR.dark);
    expect(screen.getByRole("radio", { name: "Dunkel" })).toBeChecked();
  });

  it("switches the N shortcut on and off (off by default)", async () => {
    const user = renderDialog();
    const toggle = screen.getByRole("switch", { name: "N legt eine neue Bewerbung an" });
    expect(toggle).not.toBeChecked();
    expect(toggle).toHaveAccessibleDescription(/kein Eingabefeld und kein Dialog/);
    await user.click(toggle);
    expect(toggle).toBeChecked();
    expect(usePrefs.getState().newShortcut).toBe(true);
  });

  it("links to the help pages and onboarding, and sets the backup reminder", async () => {
    const user = renderDialog();
    expect(screen.getByRole("link", { name: "Hilfe-Seiten öffnen" })).toHaveAttribute("href", "/hilfe");
    expect(screen.getByRole("link", { name: "Einführung noch einmal ansehen" })).toHaveAttribute("href", "/willkommen");
    await user.click(screen.getByRole("radio", { name: "Wöchentlich" }));
    expect(usePrefs.getState().erinnerung).toBe("woche");
  });

  it("closes through the overlay route", async () => {
    const user = renderDialog();
    await user.click(screen.getByRole("button", { name: "Einstellungen schließen" }));
    expect(window.location.hash).toBe("");
  });
});
