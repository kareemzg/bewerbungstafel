/**
 * Runs on the job ad's page, not in the app: the bookmarklet is this function's source text.
 * So it must stay self-contained (no imports, no outer names, no German text) and return nothing,
 * or the browser would replace the job page with the result.
 *
 * Finds the first schema.org `JobPosting` in the page's JSON-LD and opens the app with it in a new
 * tab. The posting goes as it is, minus descriptions and with long strings cut; its free texts
 * (description, skills, requirements) go once more as `text`, tags stripped and cut, for the app's
 * stack suggestions. The app does all mapping, so its fixes reach bookmarklets dragged long ago.
 */
export function collectJobPosting(appUrl: string, version: number): void {
  let posting: Record<string, unknown> | null = null;
  const visit = (node: unknown, depth: number): void => {
    if (posting !== null || depth > 8 || typeof node !== "object" || node === null) return;
    if (Array.isArray(node)) {
      for (const item of node) visit(item, depth + 1);
      return;
    }
    const record = node as Record<string, unknown>;
    const type = record["@type"];
    if (type === "JobPosting" || (Array.isArray(type) && type.includes("JobPosting"))) {
      posting = record;
      return;
    }
    for (const value of Object.values(record)) visit(value, depth + 1);
  };
  for (const script of Array.from(document.querySelectorAll('script[type="application/ld+json"]'))) {
    try {
      visit(JSON.parse(script.textContent || ""), 0);
    } catch {
      // A broken JSON-LD block: skip it.
    }
  }

  const parts: string[] = [];
  const collect = (value: unknown, depth: number): void => {
    if (depth > 3) return;
    if (typeof value === "string") parts.push(value);
    else if (Array.isArray(value)) for (const item of value) collect(item, depth + 1);
    else if (typeof value === "object" && value !== null) {
      const record = value as Record<string, unknown>;
      collect(record.name, depth + 1);
      collect(record.description, depth + 1);
    }
  };
  const found: Record<string, unknown> = posting ?? {};
  for (const key of ["description", "skills", "qualifications", "responsibilities", "experienceRequirements"]) {
    collect(found[key], 0);
  }
  // Escaped HTML is unescaped first, so its tags go too; a tag becomes a space so list items stay apart.
  const text = parts
    .join("\n")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 8000);

  const cut: unknown = JSON.parse(
    JSON.stringify(posting, (key, value: unknown) => {
      if (key === "description") return undefined;
      return typeof value === "string" && value.length > 500 ? value.slice(0, 500) : value;
    }),
  );
  const json = JSON.stringify({ v: version, url: location.href.slice(0, 2000), posting: cut, text });
  window.open(`${appUrl}#uebernehmen/${encodeURIComponent(json)}`, "_blank", "noopener,noreferrer");
}

/**
 * The `javascript:` URL for the bookmarks bar. The code is percent-encoded, since a bare `%` or `#`
 * would break it. `appUrl` is baked in: a bookmarklet dragged from localhost keeps pointing there.
 */
export function bookmarkletHref(appUrl: string, version: number): string {
  const code = `(${collectJobPosting.toString()})(${JSON.stringify(appUrl)},${version});`;
  return `javascript:${encodeURIComponent(code)}`;
}
