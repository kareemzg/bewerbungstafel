import { describe, expect, it } from "vitest";
import { STATUSES } from "@/shared/data/schema";
import { makeBewerbung } from "@/shared/data/test-utils";
import { buildPrompt } from "./prompt";

const full = makeBewerbung({
  firma: "Rheinpixel",
  rolle: "Frontend Engineer",
  status: "gespraech_vereinbart",
  stack: ["React", "TypeScript"],
  luecken: ["GraphQL", "Micro-Frontends"],
  notiz: "  Gespräch mit der Teamleitung.\nCase Study mitbringen.  ",
});

const minimal = makeBewerbung({ firma: "Elbwerk", status: "noch_nicht_beworben" });

describe("buildPrompt", () => {
  it("builds the full prompt from role, company, status, stack, gaps and note", () => {
    expect(buildPrompt(full)).toBe(
      [
        "Du bist mein Coach für Vorstellungsgespräche. Bereite mich auf ein Gespräch bei Rheinpixel für die Stelle „Frontend Engineer“ vor.",
        "",
        "Stand der Bewerbung: Gespräch vereinbart. Das erste Gespräch steht bald an.",
        "",
        "Stack und Kenntnisse für die Stelle: React, TypeScript",
        "Meine Lücken (Themen, in denen ich noch unsicher bin): GraphQL, Micro-Frontends",
        "",
        "Meine Notizen:",
        "Gespräch mit der Teamleitung.",
        "Case Study mitbringen.",
        "",
        "Bitte:",
        "1. Nenn mir die zehn wahrscheinlichsten Fragen für diese Rolle, gemischt aus Fach- und Verhaltensfragen, jeweils mit einem Hinweis, worauf eine gute Antwort achtet.",
        "2. Zeig mir für jede Lücke, was ich bis zum Gespräch realistisch aufholen kann und wie ich ehrlich und souverän antworte, wenn danach gefragt wird.",
        "3. Schlag mir fünf kluge Fragen vor, die ich Rheinpixel stellen kann.",
        "4. Führ danach ein Probeinterview mit mir: eine Frage nach der anderen, warte jeweils auf meine Antwort und gib mir kurzes, ehrliches Feedback.",
        "",
        "Antworte auf Deutsch.",
      ].join("\n"),
    );
  });

  it("leaves out empty fields without stray headings, blank lines or gaps in the numbering", () => {
    const prompt = buildPrompt(minimal);
    expect(prompt).toContain("Gespräch bei Elbwerk vor.");
    expect(prompt).not.toMatch(/Stelle „|Stack|Lücke|Notizen|undefined|\n{3}/);
    expect(prompt).toMatch(/1\. Nenn mir[^\n]*\n2\. Schlag mir[^\n]*\n3\. Führ danach/);
  });

  it("treats a blank role or note as empty", () => {
    const prompt = buildPrompt({ ...minimal, rolle: "  ", notiz: " \n " });
    expect(prompt).not.toMatch(/Stelle „|Notizen/);
  });

  it("leaves out the contact person, salary and job link", () => {
    const entry = makeBewerbung({
      ...full,
      ansprechperson: "Jana Weber",
      link: "https://example.com/job",
      gehalt: { min: 70000, waehrung: "EUR", zeitraum: "jahr" },
    });
    expect(buildPrompt(entry)).not.toMatch(/Jana|example\.com|70/);
  });

  it.each(STATUSES)("names the status %s and a focus for it", (status) => {
    const prompt = buildPrompt({ ...minimal, status });
    expect(prompt).toMatch(/Stand der Bewerbung: .+\. \S/);
  });
});
