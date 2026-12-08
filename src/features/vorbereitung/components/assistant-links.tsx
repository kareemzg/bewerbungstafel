import { useId } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { messages } from "@/shared/i18n";
import { ASSISTANTS } from "../lib/assistants";

/**
 * Plain links to a blank chat in a new tab. A click copies the prompt first and lets the link
 * open as usual, so no popup blocker gets in the way and Electron can hand it to the browser.
 */
export function AssistantLinks({ onOpen }: { onOpen: () => void }) {
  const m = messages.vorbereitung;
  const titleId = useId();
  const hintId = useId();
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <h3 id={titleId} className="font-sans text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {m.openTitle}
      </h3>
      <p id={hintId} className="-mt-1 text-xs text-muted-foreground">
        {m.openHint}
      </p>
      <ul className="flex flex-wrap gap-2">
        {ASSISTANTS.map((a) => (
          <li key={a.name}>
            <Button asChild variant="outline" size="sm">
              <a href={a.url} target="_blank" rel="noopener noreferrer" aria-describedby={hintId} onClick={onOpen}>
                {a.name}
                <ExternalLink aria-hidden data-icon="inline-end" />
                <span className="sr-only">{messages.common.newTab}</span>
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
