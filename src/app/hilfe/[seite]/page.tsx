import type { Metadata } from "next";
import type { MDXContent } from "mdx/types";
import { notFound } from "next/navigation";
import { messages } from "@/shared/i18n";
import { HilfeArtikel, HilfeLayout, isSeite, SEITEN, type Seite } from "@/features/hilfe";
import Anzeigen from "../_inhalte/anzeigen.mdx";
import Bewerbungen from "../_inhalte/bewerbungen.mdx";
import Daten from "../_inhalte/daten.mdx";
import Uebersicht from "../_inhalte/uebersicht.mdx";
import Vorbereitung from "../_inhalte/vorbereitung.mdx";

// The MDX text lives with the route: the help feature stays free of .mdx, so its tests run without it.
const INHALTE = {
  bewerbungen: Bewerbungen,
  uebersicht: Uebersicht,
  anzeigen: Anzeigen,
  vorbereitung: Vorbereitung,
  daten: Daten,
} satisfies Record<Seite, MDXContent>;

type Props = { params: Promise<{ seite: string }> };

// Static export: only the listed pages exist.
export const dynamicParams = false;

export function generateStaticParams() {
  return SEITEN.map((seite) => ({ seite }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { seite } = await params;
  if (!isSeite(seite)) return {};
  const m = messages.hilfe;
  return { title: `${m.seiten[seite].titel} – ${m.titel} – ${messages.app.name}` };
}

export default async function Page({ params }: Props) {
  const { seite } = await params;
  if (!isSeite(seite)) notFound();
  const Inhalt = INHALTE[seite];
  return (
    <HilfeLayout aktuell={seite}>
      <HilfeArtikel seite={seite}>
        <Inhalt />
      </HilfeArtikel>
    </HilfeLayout>
  );
}
