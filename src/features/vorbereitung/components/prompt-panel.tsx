"use client";

import { useId, useMemo, useRef } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { responsiveDialog } from "@/shared/dialog/responsive-dialog";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/utils";
import { useCopyPrompt } from "../hooks/use-copy-prompt";
import { buildPrompt, type PromptInput } from "../lib/prompt";
import { AssistantLinks } from "./assistant-links";

/** Body and footer of the dialog: the read-only prompt, the assistant links and the copy button. */
export function PromptPanel({ entry, onClose }: { entry: PromptInput; onClose: () => void }) {
  const m = messages.vorbereitung;
  const prompt = useMemo(() => buildPrompt(entry), [entry]);
  const field = useRef<HTMLTextAreaElement>(null);
  const { copied, copy } = useCopyPrompt(prompt, field);
  const fieldId = useId();
  const hintId = useId();
  const hasNotiz = entry.notiz.trim() !== "";

  return (
    <>
      <div className={cn(responsiveDialog.body, responsiveDialog.safeBottom, "flex flex-col gap-5")}>
        <p className="text-sm text-muted-foreground">{m.intro}</p>
        <div className="flex flex-col gap-2">
          <Label htmlFor={fieldId}>{m.promptLabel}</Label>
          <Textarea
            ref={field}
            id={fieldId}
            readOnly
            value={prompt}
            aria-describedby={hasNotiz ? hintId : undefined}
            className="min-h-48 resize-none bg-muted/40 text-sm leading-relaxed md:text-sm dark:bg-muted/40"
          />
          {hasNotiz && (
            <p id={hintId} className="text-xs text-muted-foreground">
              {m.notizHint}
            </p>
          )}
        </div>
        <AssistantLinks onOpen={() => void copy()} />
      </div>
      <div className={responsiveDialog.footer}>
        <Button variant="outline" onClick={onClose}>
          {m.schliessen}
        </Button>
        <Button onClick={() => void copy()}>
          {copied ? <Check aria-hidden data-icon="inline-start" /> : <Copy aria-hidden data-icon="inline-start" />}
          {copied ? m.copied : m.copy}
        </Button>
      </div>
    </>
  );
}
