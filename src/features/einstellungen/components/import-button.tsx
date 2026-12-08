"use client";

import { useRef } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { messages } from "@/shared/i18n";
import { useImport, type ImportCallbacks } from "../hooks/use-import";
import { ImportQuestion } from "./import-question";

type ImportButtonProps = ImportCallbacks & Omit<React.ComponentProps<typeof Button>, "onClick" | "children">;

/** "Sicherung importieren": picks a backup file and imports it, asking first if there is data already. */
export function ImportButton({ onImported, onUndone, variant = "outline", ...props }: ImportButtonProps) {
  const { start, ...question } = useImport({ onImported, onUndone });
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button ref={ref} variant={variant} {...props} onClick={start}>
        <Upload aria-hidden data-icon="inline-start" />
        {messages.einstellungen.importieren}
      </Button>
      <ImportQuestion {...question} onCloseFocus={() => ref.current?.focus()} />
    </>
  );
}
