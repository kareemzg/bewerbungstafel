import Link from "next/link";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/utils";
import { HILFE_PATH, SEITEN, seitePfad, type Seite } from "../lib/seiten";

const m = messages.hilfe;

const EINTRAEGE = [
  { href: HILFE_PATH, titel: m.alleThemen, seite: undefined },
  ...SEITEN.map((seite) => ({ href: seitePfad(seite), titel: m.seiten[seite].titel, seite })),
];

/**
 * The topic menu. On phones the links wrap as chips above the content (the skip link jumps
 * past them); from `md` it is a column beside the content.
 */
export function HilfeNav({ aktuell }: { aktuell?: Seite }) {
  return (
    <nav aria-label={m.navLabel}>
      <ul className="flex flex-wrap gap-2 md:sticky md:top-6 md:flex-col md:gap-0.5">
        {EINTRAEGE.map(({ href, titel, seite }) => {
          const offen = seite === aktuell;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={offen ? "page" : undefined}
                className={cn(
                  "block rounded-md border px-3 py-1.5 text-sm transition-colors hover:bg-muted md:border-transparent md:py-2",
                  offen && "border-primary bg-accent font-semibold text-accent-foreground md:border-transparent",
                )}
              >
                {titel}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
