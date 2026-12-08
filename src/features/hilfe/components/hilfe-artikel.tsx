import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { messages } from "@/shared/i18n";
import { Seitentitel } from "@/shared/layout/seitentitel";
import { naechsteSeite, seitePfad, type Seite } from "../lib/seiten";

const m = messages.hilfe;

/** One help page: its title and summary from `messages.hilfe.seiten`, the MDX text, the next topic. */
export function HilfeArtikel({ seite, children }: { seite: Seite; children: React.ReactNode }) {
  const { titel, beschreibung } = m.seiten[seite];
  const naechste = naechsteSeite(seite);
  return (
    <article className="flex max-w-[68ch] flex-col">
      <Seitentitel>{titel}</Seitentitel>
      <p className="mt-3 text-muted-foreground sm:text-lg">{beschreibung}</p>
      {children}
      {naechste && (
        <p className="mt-12 border-t pt-6">
          <span className="block text-sm text-muted-foreground">{m.weiter}</span>
          <Link
            href={seitePfad(naechste)}
            className="inline-flex items-center gap-1.5 font-heading text-lg font-semibold text-primary underline underline-offset-4"
          >
            {m.seiten[naechste].titel}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </p>
      )}
    </article>
  );
}
