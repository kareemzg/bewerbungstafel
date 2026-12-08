"use client";

import { Section } from "@/shared/dialog/section";
import { messages } from "@/shared/i18n";
import { usePrefs } from "@/shared/preferences/store";
import { SwitchField } from "./switch-field";

const m = messages.einstellungen;

/** Opt-in single-key shortcut (off by default: WCAG 2.1.4). */
export function KuerzelSection() {
  const on = usePrefs((s) => s.newShortcut);
  const setOn = usePrefs((s) => s.setNewShortcut);
  return (
    <Section title={m.kuerzel}>
      <SwitchField label={m.kuerzelNeu} hint={m.kuerzelNeuHint} checked={on} onCheckedChange={setOn} />
    </Section>
  );
}
