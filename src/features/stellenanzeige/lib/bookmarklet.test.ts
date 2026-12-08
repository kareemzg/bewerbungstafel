import { afterEach, describe, expect, it, vi } from "vitest";
import { parseOverlayHash } from "@/shared/overlay";
import { bookmarkletHref } from "./bookmarklet";
import { BESCHREIBUNG, PERSONIO, STEPSTONE } from "./fixtures";
import { PAYLOAD_VERSION, readUebernahme } from "./payload";

const APP = "https://app.example/";

/** Puts JSON-LD blocks on the "job page" (this jsdom document). */
function jobPage(...blocks: string[]) {
  document.head.innerHTML = blocks.map((b) => `<script type="application/ld+json">${b}</script>`).join("");
}

/** Runs the bookmarklet the way a browser does: decode the javascript: URL, evaluate it. */
function click(href: string) {
  const open = vi.spyOn(window, "open").mockImplementation(() => null);
  const code = decodeURIComponent(href.slice("javascript:".length));
  // Evaluating the bookmarklet is the test.
  const result: unknown = new Function(`return ${code.replace(/;$/, "")}`)();
  return { result, open };
}

/** The app side: what the opened URL's hash hands over. */
function handedOver(url: string) {
  const route = parseOverlayHash(new URL(url).hash);
  if (route?.kind !== "uebernehmen") throw new Error(`not a hand-over: ${url}`);
  return route.daten;
}

afterEach(() => {
  document.head.innerHTML = "";
  vi.restoreAllMocks();
});

describe("bookmarklet", () => {
  it("is a percent-encoded javascript: URL without bare % or #", () => {
    const href = bookmarkletHref(APP, PAYLOAD_VERSION);
    expect(href.startsWith("javascript:")).toBe(true);
    expect(href.slice("javascript:".length)).not.toMatch(/[#\s"<>]|%(?![\dA-F]{2})/);
  });

  it("finds the posting, opens the app in a new tab and leaves the page alone", () => {
    jobPage('{"@type":"BreadcrumbList"}', JSON.stringify(STEPSTONE));
    const { result, open } = click(bookmarkletHref(APP, PAYLOAD_VERSION));

    expect(result).toBeUndefined();
    expect(open).toHaveBeenCalledOnce();
    const [url, target, features] = open.mock.lastCall as [string, string, string];
    expect(url.startsWith(`${APP}#uebernehmen/`)).toBe(true);
    expect([target, features]).toEqual(["_blank", "noopener,noreferrer"]);

    const daten = handedOver(url);
    expect(readUebernahme(daten)).toMatchObject({
      status: "gefunden",
      vorlage: { firma: "Elbwerk Solutions GmbH", link: window.location.href },
    });
  });

  it("finds a posting nested in @graph and skips broken blocks", () => {
    jobPage("{kaputt", JSON.stringify({ "@graph": [{ "@type": "WebPage" }, { ...PERSONIO, "@type": ["JobPosting"] }] }));
    const { open } = click(bookmarkletHref(APP, PAYLOAD_VERSION));
    expect(readUebernahme(handedOver(open.mock.lastCall![0] as string))).toMatchObject({
      vorlage: { firma: "Rheinsicht AG" },
    });
  });

  it("still opens the app when the page has no posting", () => {
    jobPage();
    const { open } = click(bookmarkletHref(APP, PAYLOAD_VERSION));
    expect(readUebernahme(handedOver(open.mock.lastCall![0] as string)).status).toBe("keineDaten");
  });

  it("hands over the ad's texts without markup, for stack suggestions", () => {
    jobPage(JSON.stringify({ ...STEPSTONE, description: BESCHREIBUNG, skills: [{ "@type": "DefinedTerm", name: "Redis" }] }));
    const { open } = click(bookmarkletHref(APP, PAYLOAD_VERSION));
    const daten = handedOver(open.mock.lastCall![0] as string);
    const { text, posting } = JSON.parse(daten) as { text: string; posting: Record<string, unknown> };

    expect(text).toContain("React TypeScript und baust");
    expect(text).not.toMatch(/[<>]/);
    expect(posting).not.toHaveProperty("description");
    expect(readUebernahme(daten).stack).toEqual(expect.arrayContaining(["React", "TypeScript", "Redis"]));
  });

  it("cuts long texts, so a huge ad still arrives with its fields", () => {
    // An emoji right at the cut must not break the URL encoding.
    const description = `${"ä".repeat(7999)}🚀${"Lange Beschreibung ".repeat(5000)}`;
    jobPage(JSON.stringify({ ...STEPSTONE, description, qualifications: "q".repeat(50_000) }));
    const { open } = click(bookmarkletHref(APP, PAYLOAD_VERSION));
    const daten = handedOver(open.mock.lastCall![0] as string);

    expect((JSON.parse(daten) as { text: string }).text.length).toBeLessThanOrEqual(8000);
    expect(readUebernahme(daten)).toMatchObject({ status: "gefunden", vorlage: { firma: "Elbwerk Solutions GmbH" } });
  });
});
