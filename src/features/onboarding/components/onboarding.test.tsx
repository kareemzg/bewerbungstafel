import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setPlatform, type Speicherschutz } from "@/shared/platform";
import { installFakePlatform } from "@/shared/platform/test-utils";
import { PREFS_DEFAULTS, usePrefs } from "@/shared/preferences/store";
import { Onboarding } from "./onboarding";

afterEach(() => {
  setPlatform(undefined);
  usePrefs.setState(PREFS_DEFAULTS);
  localStorage.clear();
});

function renderOnboarding(jetzt: Speicherschutz = "nichtZugesagt", gefragt: Speicherschutz = "nichtZugesagt") {
  const platform = installFakePlatform({
    speicherschutz: vi.fn(async () => jetzt),
    speicherSchuetzen: vi.fn(async () => gefragt),
  });
  render(<Onboarding />);
  return { user: userEvent.setup(), platform };
}

const heading = () => screen.getByRole("heading", { level: 1 });
const weiter = (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole("button", { name: "Weiter" }));

describe("Onboarding", () => {
  it("starts with what the app is, says which step it is, and marks itself as seen", () => {
    renderOnboarding();
    expect(heading()).toHaveAccessibleName("Schritt 1 von 3: Behalte jede Bewerbung im Blick");
    expect(screen.getByText("Bleibt in deinem Browser")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Überspringen" })).toHaveAttribute("href", "/");
    expect(screen.queryByRole("button", { name: "Zurück" })).not.toBeInTheDocument();
    expect(usePrefs.getState().onboardingGesehen).toBe(true);
  });

  it("moves focus to the new step's heading, forward and back", async () => {
    const { user } = renderOnboarding();
    await weiter(user);
    expect(heading()).toHaveAccessibleName("Schritt 2 von 3: Deine Daten bleiben bei dir");
    expect(heading()).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Zurück" }));
    expect(heading()).toHaveAccessibleName(/^Schritt 1 von 3/);
    expect(heading()).toHaveFocus();
  });

  it("asks the browser to keep the data and explains a refusal calmly, with focus on the answer", async () => {
    const { user, platform } = renderOnboarding("nichtZugesagt", "nichtZugesagt");
    await weiter(user);
    await user.click(await screen.findByRole("button", { name: "Browser fragen" }));
    expect(platform.speicherSchuetzen).toHaveBeenCalledOnce();
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent(/hat das nicht zugesagt\. Das ist häufig/);
    expect(status).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Browser fragen" })).not.toBeInTheDocument();
  });

  it("confirms when the browser agrees", async () => {
    const { user } = renderOnboarding("nichtZugesagt", "dauerhaft");
    await weiter(user);
    await user.click(await screen.findByRole("button", { name: "Browser fragen" }));
    expect(screen.getByRole("status")).toHaveTextContent(/^Erledigt/);
  });

  it.each([
    ["dauerhaft", /^Erledigt/],
    ["nichtVerfuegbar", /bietet das nicht an/],
  ] as const)("shows %s at once, without a button to ask", async (jetzt, text) => {
    const { user, platform } = renderOnboarding(jetzt);
    await weiter(user);
    expect(await screen.findByText(text)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Browser fragen" })).not.toBeInTheDocument();
    expect(platform.speicherSchuetzen).not.toHaveBeenCalled();
  });

  it("ends with backups and a reminder choice, then leads to the board", async () => {
    const { user } = renderOnboarding();
    await weiter(user);
    await weiter(user);
    expect(heading()).toHaveAccessibleName("Schritt 3 von 3: Sichere ab und zu eine Datei");
    expect(screen.getByText(/„Sicherung exportieren“ und „Sicherung importieren“/)).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Alle 2 Wochen" })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: "Monatlich" }));
    expect(usePrefs.getState().erinnerung).toBe("monat");
    expect(screen.getByRole("link", { name: "Zur Übersicht" })).toHaveAttribute("href", "/");
    expect(screen.queryByRole("link", { name: "Überspringen" })).not.toBeInTheDocument();
  });
});
