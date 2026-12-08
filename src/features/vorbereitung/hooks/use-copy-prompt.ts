"use client";

import { useEffect, useState, type RefObject } from "react";
import { toast } from "sonner";
import { messages } from "@/shared/i18n";
import { copyText } from "@/shared/lib/clipboard";

const COPIED_MS = 2000;

/**
 * Copies the prompt and says so in a toast (announced to screen readers). If the browser
 * refuses, the prompt text is selected so a manual Ctrl/Cmd+C works.
 */
export function useCopyPrompt(text: string, field: RefObject<HTMLTextAreaElement | null>) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  /** Starts the write synchronously, inside the click. */
  const copy = () =>
    copyText(text).then((ok) => {
      if (ok) {
        setCopied(true);
        toast.success(messages.vorbereitung.copiedToast);
        return;
      }
      field.current?.focus();
      field.current?.select();
      toast.error(messages.vorbereitung.copyFailed);
    });

  return { copied, copy };
}
