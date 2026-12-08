import { messages } from "@/shared/i18n";
import { ErinnerungChoice } from "@/shared/preferences/erinnerung-choice";

const m = messages.onboarding.sicherung;
const e = messages.einstellungen;

/** Step 3: backup files, where to find them, and how often to be reminded. */
export function SicherungSchritt() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p className="text-muted-foreground sm:text-lg">{m.text}</p>
        <p className="text-sm text-muted-foreground">{m.wo(e.exportieren, e.importieren)}</p>
      </div>
      <div className="flex flex-col gap-2 rounded-xl border bg-card p-4 sm:p-5">
        <ErinnerungChoice />
        <p className="text-sm text-muted-foreground">{m.erinnerungText}</p>
      </div>
    </div>
  );
}
