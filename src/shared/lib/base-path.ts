/**
 * The path the app is served under, without a trailing slash: "" locally, "/bewerbungstafel" on
 * GitHub Pages. Set at build time through NEXT_PUBLIC_BASE_PATH (read by next.config.ts as well).
 * next/link adds it on its own; only hand-written URLs, such as inline scripts, need it.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
