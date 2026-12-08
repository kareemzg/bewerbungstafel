"use client";

import { ChoiceGroup, toOptions } from "@/shared/choice/choice-group";
import { messages } from "@/shared/i18n";
import { ERINNERUNGEN, isErinnerung } from "./erinnerung";
import { usePrefs } from "./store";

const OPTIONS = toOptions(ERINNERUNGEN, messages.erinnerung);

/** How often the board reminds the user to save a backup (onboarding and Settings). */
export function ErinnerungChoice({ className }: { className?: string }) {
  const value = usePrefs((s) => s.erinnerung);
  const set = usePrefs((s) => s.setErinnerung);
  return (
    <ChoiceGroup
      label={messages.erinnerung.label}
      value={value}
      onChange={(v) => isErinnerung(v) && set(v)}
      options={OPTIONS}
      className={className}
    />
  );
}
