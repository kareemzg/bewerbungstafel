import { ShieldCheck, SquareKanban, UserRoundX, type LucideIcon } from "lucide-react";
import { messages } from "@/shared/i18n";

const m = messages.onboarding.willkommen;

const PUNKTE: { icon: LucideIcon; titel: string; text: string }[] = [
  { icon: SquareKanban, titel: m.ueberblick, text: m.ueberblickText },
  { icon: ShieldCheck, titel: m.lokal, text: m.lokalText },
  { icon: UserRoundX, titel: m.ohneKonto, text: m.ohneKontoText },
];

/** Step 1: what the app is, that data stays in the browser, no signup. */
export function WillkommenSchritt() {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-muted-foreground sm:text-lg">{m.text}</p>
      <ul className="grid gap-4 sm:grid-cols-3">
        {PUNKTE.map(({ icon: Icon, titel, text }) => (
          <li key={titel} className="flex gap-3 sm:flex-col">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
              <Icon aria-hidden className="size-4.5" />
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="font-medium">{titel}</p>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
