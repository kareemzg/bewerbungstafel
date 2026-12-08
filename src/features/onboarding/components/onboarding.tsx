"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { messages } from "@/shared/i18n";
import { Seitentitel } from "@/shared/layout/seitentitel";
import { cn } from "@/shared/lib/utils";
import { usePrefs } from "@/shared/preferences/store";
import { DatenSchritt } from "./daten-schritt";
import { SicherungSchritt } from "./sicherung-schritt";
import { WillkommenSchritt } from "./willkommen-schritt";

const m = messages.onboarding;

type Schritt = { titel: string; Inhalt: ComponentType };

const SCHRITTE: readonly [Schritt, ...Schritt[]] = [
  { titel: m.willkommen.titel, Inhalt: WillkommenSchritt },
  { titel: m.daten.titel, Inhalt: DatenSchritt },
  { titel: m.sicherung.titel, Inhalt: SicherungSchritt },
];

/** First-visit walk-through at `/willkommen`: what the app is, where data lives, backups. */
export function Onboarding() {
  const [index, setIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const markGesehen = usePrefs((s) => s.markOnboardingGesehen);

  // Seen as soon as it is shown: the board never sends the user here twice.
  useEffect(() => markGesehen(), [markGesehen]);
  // A new step replaces the content: its heading takes the focus so it is read out (not on page load).
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [index]);

  const go = (next: number) => {
    moved.current = true;
    setIndex(next);
    window.scrollTo({ top: 0 });
  };

  const { titel, Inhalt } = SCHRITTE[index] ?? SCHRITTE[0];
  const letzter = index === SCHRITTE.length - 1;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-4 pt-4">
        <p className="font-heading text-xl font-bold tracking-tight">{messages.app.name}</p>
        {!letzter && (
          <Button asChild variant="ghost">
            <Link href="/">{m.ueberspringen}</Link>
          </Button>
        )}
      </header>
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 pt-8 pb-10 sm:pt-14">
        <Fortschritt index={index} von={SCHRITTE.length} />
        <Seitentitel ref={heading} tabIndex={-1} className="outline-none">
          <span className="sr-only">{`${m.schritt(index + 1, SCHRITTE.length)}:`}</span> {titel}
        </Seitentitel>
        <Inhalt />
        <div className="mt-2 flex flex-wrap items-center gap-3 border-t pt-6">
          {index > 0 && (
            <Button variant="outline" size="lg" onClick={() => go(index - 1)}>
              <ArrowLeft aria-hidden data-icon="inline-start" />
              {m.zurueck}
            </Button>
          )}
          {letzter ? (
            <Button asChild size="lg" className="ml-auto">
              <Link href="/">{messages.common.zurUebersicht}</Link>
            </Button>
          ) : (
            <Button size="lg" className="ml-auto" onClick={() => go(index + 1)}>
              {m.weiter}
              <ArrowRight aria-hidden data-icon="inline-end" />
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}

/** "Schritt 2 von 3" with a bar per step; for sight only, the heading carries it for screen readers. */
function Fortschritt({ index, von }: { index: number; von: number }) {
  return (
    <div aria-hidden className="flex flex-col gap-2">
      <p className="text-sm font-medium text-muted-foreground">{m.schritt(index + 1, von)}</p>
      <div className="flex gap-1.5">
        {Array.from({ length: von }, (_, i) => (
          <span key={i} className={cn("h-1 flex-1 rounded-full", i <= index ? "bg-primary" : "bg-border")} />
        ))}
      </div>
    </div>
  );
}
