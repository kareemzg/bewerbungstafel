"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CircleCheck, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { messages } from "@/shared/i18n";
import { getPlatform, type Speicherschutz } from "@/shared/platform";

const m = messages.onboarding.daten;

/** Step 2: where the data lives, what can remove it, and asking the browser to keep it. */
export function DatenSchritt() {
  // null while the browser is being asked for the current state.
  const [schutz, setSchutz] = useState<Speicherschutz | null>(null);
  const [gefragt, setGefragt] = useState(false);
  const status = useRef<HTMLParagraphElement>(null);
  const id = useId();

  useEffect(() => {
    let live = true;
    void getPlatform()
      .speicherschutz()
      .then((s) => live && setSchutz(s));
    return () => {
      live = false;
    };
  }, []);

  // The button is gone once asked: the answer takes the focus, so it is read out and Tab carries on
  // from here. After render, since the empty answer is hidden and can't take focus before.
  useEffect(() => {
    if (gefragt) status.current?.focus();
  }, [gefragt]);

  const fragen = async () => {
    setSchutz(await getPlatform().speicherSchuetzen());
    setGefragt(true);
  };

  // Only "not promised" can still be asked; the other answers are shown straight away.
  const fragbar = schutz === "nichtZugesagt" && !gefragt;
  const antwort = schutz !== null && !fragbar ? m.status[schutz] : null;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-muted-foreground sm:text-lg">{m.text}</p>
      <section aria-labelledby={`${id}-wissen`} className="flex flex-col gap-2">
        <h2 id={`${id}-wissen`} className="font-medium">
          {m.gutZuWissen}
        </h2>
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-muted-foreground marker:text-primary">
          {m.risiken.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </section>
      <section aria-labelledby={`${id}-schutz`} className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:p-5">
        <div className="flex flex-col gap-1">
          <h2 id={`${id}-schutz`} className="font-medium">
            {m.schutzTitel}
          </h2>
          <p className="text-sm text-muted-foreground">{m.schutzText}</p>
        </div>
        {fragbar && (
          <Button className="self-start" onClick={fragen}>
            {m.schuetzen}
          </Button>
        )}
        {/* Always there, so the answer is announced when it arrives. */}
        <p ref={status} role="status" tabIndex={-1} className="flex items-start gap-2 text-sm outline-none empty:hidden">
          {antwort && <StatusIcon dauerhaft={schutz === "dauerhaft"} />}
          {antwort}
        </p>
      </section>
    </div>
  );
}

function StatusIcon({ dauerhaft }: { dauerhaft: boolean }) {
  const Icon = dauerhaft ? CircleCheck : Info;
  return <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />;
}
