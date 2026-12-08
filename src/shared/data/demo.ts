import { toLocalIsoDate } from "@/shared/lib/date";
import type { Bewerbung, Status } from "./schema";

/** Fictional companies only. Dates are relative to `now` so the demo always looks current. */
type DemoSeed = {
  firma: string;
  rolle: string;
  ort: string;
  modus?: Bewerbung["modus"];
  typ?: Bewerbung["typ"];
  gehalt?: Bewerbung["gehalt"];
  link?: string;
  stack: string[];
  luecken: string[];
  notiz?: string;
  ansprechperson?: string;
  fristInTagen?: number;
  /** [status, days ago], oldest first */
  verlauf: [Status, number][];
};

const seeds: DemoSeed[] = [
  {
    firma: "Nordlicht Software GmbH",
    rolle: "Senior Frontend Engineer",
    ort: "Hamburg",
    modus: "hybrid",
    gehalt: { min: 72000, max: 85000, waehrung: "EUR", zeitraum: "jahr" },
    link: "https://example.com/jobs/nordlicht-frontend",
    stack: ["React", "TypeScript", "Next.js", "Playwright"],
    luecken: ["GraphQL", "Micro-Frontends"],
    notiz:
      "Team von 6 Leuten, Produkt im Logistikbereich. Fragen: Wie läuft Code-Review? Wie viele Meetings pro Woche?",
    ansprechperson: "Jana Petersen (Recruiting)",
    verlauf: [
      ["unterlagen_fertig", 26],
      ["abgeschickt", 24],
      ["gespraech_vereinbart", 3],
    ],
  },
  {
    firma: "Alpenblick Digital AG",
    rolle: "Fullstack Developer",
    ort: "Zürich",
    modus: "vor_ort",
    gehalt: { min: 110000, max: 125000, waehrung: "CHF", zeitraum: "jahr" },
    stack: ["Vue", "Node.js", "PostgreSQL"],
    luecken: ["Kubernetes", "Schweizer Arbeitsrecht"],
    ansprechperson: "Marco Bühler",
    verlauf: [
      ["abgeschickt", 33],
      ["warte_auf_antwort", 27],
    ],
  },
  {
    firma: "Kiezkraft GmbH",
    rolle: "Product Designer",
    ort: "Berlin",
    modus: "remote",
    stack: ["Figma", "Design Systems", "User Research"],
    luecken: ["Accessibility-Audits"],
    notiz: "Zweites Gespräch mit dem CPO. Case Study zum Onboarding vorbereiten.",
    verlauf: [
      ["abgeschickt", 30],
      ["gespraech_vereinbart", 18],
      ["zweites_gespraech", 2],
    ],
  },
  {
    firma: "Donauwerk Systems",
    rolle: "Backend Engineer (Go)",
    ort: "Wien",
    modus: "hybrid",
    gehalt: { min: 60000, max: 70000, waehrung: "EUR", zeitraum: "jahr" },
    stack: ["Go", "gRPC", "AWS"],
    luecken: ["Event Sourcing"],
    verlauf: [
      ["abgeschickt", 40],
      ["absage", 12],
    ],
  },
  {
    firma: "Rheinpixel",
    rolle: "Frontend Freelance (6 Monate)",
    ort: "Köln",
    modus: "remote",
    typ: "freelance",
    gehalt: { min: 95, max: 95, waehrung: "EUR", zeitraum: "stunde" },
    stack: ["Angular", "RxJS"],
    luecken: ["NgRx"],
    verlauf: [
      ["abgeschickt", 9],
      ["angebot", 1],
    ],
  },
  {
    firma: "Isar Health Tech",
    rolle: "Engineering Manager",
    ort: "München",
    modus: "hybrid",
    stack: ["Leadership", "Hiring", "Kotlin"],
    luecken: ["Medizinprodukte-Regulierung (MDR)"],
    fristInTagen: 6,
    notiz: "Anschreiben fertig, Referenzen noch anfragen.",
    verlauf: [
      ["noch_nicht_beworben", 5],
      ["unterlagen_fertig", 1],
    ],
  },
  {
    firma: "Bodensee Mobility",
    rolle: "Data Engineer",
    ort: "Konstanz",
    modus: "vor_ort",
    stack: ["Python", "dbt", "Snowflake"],
    luecken: [],
    fristInTagen: 14,
    verlauf: [["noch_nicht_beworben", 2]],
  },
  {
    firma: "Elbtal Logistik",
    rolle: "QA Engineer",
    ort: "Dresden",
    modus: "hybrid",
    stack: ["Cypress", "Java"],
    luecken: ["Lasttests"],
    verlauf: [
      ["abgeschickt", 50],
      ["zurueckgezogen", 20],
    ],
  },
];

const daysAgo = (now: Date, days: number) => new Date(now.getTime() - days * 86_400_000);

const DEMO_ID_PREFIX = "demo-";

/** Demo entries keep their own id prefix, so they can be removed later without touching real ones. */
export const isDemoId = (id: string): boolean => id.startsWith(DEMO_ID_PREFIX);

export function buildDemoData(now: Date = new Date()): Bewerbung[] {
  return seeds.map((s, i) => {
    const verlauf = s.verlauf.map(([status, d]) => ({ status, am: daysAgo(now, d).toISOString() }));
    const first = verlauf[0]!;
    const last = verlauf.at(-1)!;
    const sent = s.verlauf.find(([st]) => st === "abgeschickt");
    return {
      id: `${DEMO_ID_PREFIX}${i + 1}`,
      firma: s.firma,
      rolle: s.rolle,
      ort: s.ort,
      modus: s.modus,
      typ: s.typ ?? "festanstellung",
      status: last.status,
      gehalt: s.gehalt,
      datum: sent ? toLocalIsoDate(daysAgo(now, sent[1])) : undefined,
      link: s.link,
      stack: s.stack,
      luecken: s.luecken,
      notiz: s.notiz ?? "",
      ansprechperson: s.ansprechperson ?? "",
      frist: s.fristInTagen !== undefined ? toLocalIsoDate(daysAgo(now, -s.fristInTagen)) : undefined,
      verlauf,
      erstelltAm: first.am,
      geaendertAm: last.am,
    };
  });
}
