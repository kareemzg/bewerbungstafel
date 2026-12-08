import Link from "next/link";
import { Button } from "@/components/ui/button";
import { messages } from "@/shared/i18n";
import { HilfeNav } from "./hilfe-nav";
import type { Seite } from "../lib/seiten";

const m = messages.hilfe;

type HilfeLayoutProps = {
  /** The open page; none on the overview. */
  aktuell?: Seite;
  children: React.ReactNode;
};

/** Frame of every help page: header with the way back to the board, topic menu, content. */
export function HilfeLayout({ aktuell, children }: HilfeLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#inhalt"
        className="sr-only rounded-md bg-background px-3 py-2 font-medium focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:ring-2 focus:ring-ring"
      >
        {m.zumInhalt}
      </a>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 pt-4">
        <p className="font-heading text-xl font-bold tracking-tight">{messages.app.name}</p>
        <Button asChild variant="outline">
          <Link href="/">{messages.common.zurUebersicht}</Link>
        </Button>
      </header>
      <div className="mx-auto grid w-full max-w-5xl flex-1 gap-8 px-4 pt-8 pb-16 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-12 md:pt-12">
        <HilfeNav aktuell={aktuell} />
        <main id="inhalt" tabIndex={-1} className="min-w-0 outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}
