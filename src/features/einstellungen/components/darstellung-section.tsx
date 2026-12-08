"use client";

import { useTheme } from "next-themes";
import { ChoiceGroup, toOptions } from "@/shared/choice/choice-group";
import { Section } from "@/shared/dialog/section";
import { messages } from "@/shared/i18n";
import { isTheme, THEMES } from "@/shared/theme/theme";

const THEME_OPTIONS = toOptions(THEMES, messages.theme);

/** Colour scheme: System / Hell / Dunkel. */
export function DarstellungSection() {
  const { theme, setTheme } = useTheme();
  return (
    <Section title={messages.einstellungen.darstellung}>
      <ChoiceGroup
        label={messages.theme.label}
        value={theme ?? "system"}
        onChange={(v) => isTheme(v) && setTheme(v)}
        options={THEME_OPTIONS}
      />
    </Section>
  );
}
