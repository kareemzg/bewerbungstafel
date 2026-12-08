import { describe, expect, it } from "vitest";
import { BESCHREIBUNG, STEPSTONE } from "./fixtures";
import { findTech, MAX_VORSCHLAEGE, stackAusAnzeige } from "./stack";
import { LIMITS } from "@/shared/data/schema";
import { EXACT_CASE, ONLY_BY_ALIAS, TECH_TERMS } from "./tech-terms";

describe("findTech", () => {
  it("finds the technologies of a German ad, in order, and none of its everyday words", () => {
    expect(stackAusAnzeige({ ...STEPSTONE, description: BESCHREIBUNG }, undefined)).toEqual([
      "React",
      "TypeScript",
      "React Native",
      "CI/CD",
      "JavaScript",
      "Vue.js",
      "Java",
      "Node.js",
      "REST",
      "GraphQL",
      "PostgreSQL",
      "Docker",
      "Kubernetes",
      "AWS",
      "ASP.NET",
      "C#",
      "C++",
    ]);
  });

  it.each([
    ["JavaScript", ["JavaScript"]],
    ["Vue.js und ASP.NET", ["Vue.js", "ASP.NET"]],
    [".NET-Entwicklung", [".NET"]],
    ["Spring-Boot, Spring Framework", ["Spring Boot", "Spring"]],
    ["Erfahrung mit Golang", ["Go"]],
    ["Helm Charts, k8s", ["Helm", "Kubernetes"]],
    ["iOS (Swift)", ["iOS", "Swift"]],
    ["eine RESTful API", ["REST"]],
    ["react native", ["React Native"]],
    ["#Kotlin, #Java, #Spring, #SpringBoot", ["Kotlin", "Java", "Spring", "Spring Boot"]],
  ])("reads %j as %j", (text, expected) => {
    expect(findTech(text)).toEqual(expected);
  });

  it.each(["Go-Live", "Den Rest", "im Zustand", "SWIFT-Überweisung", "Teams und Chefs", "TypeScripts", "Express-Versand", "im spring"])(
    "ignores %j",
    (text) => {
      expect(findTech(text)).toEqual([]);
    },
  );

  it.each(TECH_TERMS.flatMap(([name, ...aliases]) => [
    ...(ONLY_BY_ALIAS.has(name) ? [] : [[name, name]]),
    ...aliases.map((alias) => [alias, name]),
  ]))("finds %j in a sentence as %j", (spelling, name) => {
    expect(findTech(`Erfahrung mit ${spelling}-Projekten, gern auch ${spelling}.`)).toEqual([name]);
  });

  it("has unique names that fit as tags", () => {
    const names = TECH_TERMS.map(([name]) => name);
    expect(new Set(names.map((n) => n.toLowerCase())).size).toBe(names.length);
    for (const name of names) {
      expect(name.length).toBeLessThanOrEqual(LIMITS.tag);
      // "Alle hinzufügen" hands the names over comma-separated.
      expect(name).not.toMatch(/[,;\n]/);
    }
    expect([...ONLY_BY_ALIAS, ...EXACT_CASE].every((n) => names.includes(n))).toBe(true);
  });

  it("suggests at most a handful", () => {
    const all = TECH_TERMS.map(([name]) => name).join(", ");
    expect(findTech(all)).toHaveLength(MAX_VORSCHLAEGE);
  });

  it("only ever returns dictionary names, whatever the text says", () => {
    const names = new Set(TECH_TERMS.map(([name]) => name));
    expect(findTech("<script>alert(1)</script> reactjs NODEJS postgres").every((n) => names.has(n))).toBe(true);
  });
});

describe("stackAusAnzeige", () => {
  it("reads the title, skills given as terms, and the handed-over text", () => {
    const posting = { title: "Python Developer", skills: [{ "@type": "DefinedTerm", name: "Django" }, "Redis"] };
    expect(stackAusAnzeige(posting, "Wir nutzen Terraform.")).toEqual(["Python", "Django", "Redis", "Terraform"]);
  });

  it("copes with anything", () => {
    expect(stackAusAnzeige(null, 42)).toEqual([]);
  });
});
