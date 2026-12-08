import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { messages } from "@/shared/i18n";
import { Seitentitel } from "@/shared/layout/seitentitel";
import { ONBOARDING_PATH } from "@/features/onboarding";
import { SEITEN, seitePfad } from "../lib/seiten";

const m = messages.hilfe;

/** `/hilfe`: every topic with a line on what it covers, and the way to the onboarding. */
export function HilfeUebersicht() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Seitentitel>{m.titel}</Seitentitel>
        <p className="text-muted-foreground sm:text-lg">{m.intro}</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {SEITEN.map((seite) => (
          <li key={seite}>
            <Link
              href={seitePfad(seite)}
              className="group flex h-full items-start gap-3 rounded-lg border bg-card p-4 transition-colors hover:border-primary"
            >
              <span className="flex flex-1 flex-col gap-1">
                <span className="font-heading text-lg font-semibold group-hover:underline">
                  {m.seiten[seite].titel}
                </span>
                <span className="text-sm text-muted-foreground">{m.seiten[seite].beschreibung}</span>
              </span>
              <ChevronRight aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3 border-t pt-6">
        <p className="text-muted-foreground">{m.einfuehrungText}</p>
        <Button asChild variant="outline">
          <Link href={ONBOARDING_PATH}>{m.einfuehrung}</Link>
        </Button>
      </div>
    </div>
  );
}
