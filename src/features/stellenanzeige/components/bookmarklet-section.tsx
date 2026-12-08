"use client";

import { BookmarkPlus, Copy } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Section } from "@/shared/dialog/section";
import { messages } from "@/shared/i18n";
import { copyText } from "@/shared/lib/clipboard";
import { bookmarkletHref } from "../lib/bookmarklet";
import { PAYLOAD_VERSION } from "../lib/payload";

const m = messages.stellenanzeige;

/** This page's address without the hash: where the bookmarklet sends the job ad. */
const appUrl = () => `${location.origin}${location.pathname}`;

/** The bookmarklet to drag into the bookmarks bar, and its code to copy where dragging isn't possible. */
export function BookmarkletSection() {
  const hintId = useId();
  const link = useRef<HTMLAnchorElement>(null);

  // React refuses `javascript:` in the href prop, so it is set on the element after mount.
  useEffect(() => {
    link.current?.setAttribute("href", bookmarkletHref(appUrl(), PAYLOAD_VERSION));
  }, []);

  const copy = () =>
    copyText(bookmarkletHref(appUrl(), PAYLOAD_VERSION)).then((ok) =>
      ok ? toast.success(m.kopiert) : toast.error(m.kopierenFailed),
    );

  return (
    <Section title={m.titel} hint={m.hint}>
      <div className="flex flex-wrap items-center gap-2">
        <a
          ref={link}
          href="#"
          className={buttonVariants({ variant: "outline" })}
          onClick={(e) => {
            e.preventDefault();
            toast.info(m.nurZiehen);
          }}
        >
          <BookmarkPlus aria-hidden="true" />
          {m.knopf}
        </a>
        <Button type="button" variant="ghost" onClick={copy} aria-describedby={hintId}>
          <Copy aria-hidden="true" />
          {m.kopieren}
        </Button>
      </div>
      <p id={hintId} className="text-xs text-muted-foreground">
        {m.kopierenHint}
      </p>
    </Section>
  );
}
