# Bewerbungstafel – Design plan

Approved 2026-12-02. Living document: update when a decision changes.

## Stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | Next.js 16 (App Router, `output: "export"`), TypeScript strict | One route; overlays are view state (`#neu`, `#bearbeiten/<id>`, `#vorbereitung/<id>`, `#einstellungen`) |
| Styling | Tailwind CSS 4, tokens as CSS variables in `src/app/globals.css` | shadcn variable names + six status tones |
| Components | shadcn/ui (Radix primitives), lucide-react icons | Source lives in `src/components/ui`, owned and editable |
| Data | Dexie (IndexedDB) + `useLiveQuery` | Dexie is the single source of truth for applications |
| UI state | Zustand (`src/features/board/store/ui.ts`) | Filter, selected entry, view; only the view preference is persisted |
| Theme | next-themes (`class` strategy, system default, key `bt-theme`) | |
| Validation | Zod 4 (`src/shared/data/schema.ts`) | Same schema for storage, import and forms |
| Forms | React Hook Form + `@hookform/resolvers/zod` | Screen 3 |
| Tests | Vitest + React Testing Library + fake-indexeddb | |

## Code rules

Coding and testing rules live in the project skill [`.claude/skills/code-conventions/SKILL.md`](../.claude/skills/code-conventions/SKILL.md): `type` over `interface`, enum forms by case, feature-based folders (`src/features/<feature>`, `src/shared`), SOLID, no duplication, ≤ 300 lines per file, little branching, and tests next to the file they test.

## Decisions

1. Informal **du**.
2. "Anzeige zurückgezogen" uses the grey tone and counts only in *Gesamt*, not in *Absagen*.
3. "Angebot" counts in *Laufend*.
4. Kanban has five grouped columns: Vorbereitung · Unterwegs · Im Gespräch · Angebot · Abgeschlossen. Moving = changing status (keyboard/touch); no drag-only path.
5. AI assistant links: copy first, then open a blank chat. Prompt never goes into a URL.
6. Gehalt is structured: `min`, `max`, `waehrung` (EUR/CHF), `zeitraum` (Jahr/Monat/Stunde).
7. One open entry at a time. Under 1024px it opens as a modal dialog (full screen on phones, centred from `sm`). From 1024px it shows in a non-modal panel docked beside the list (in Kanban, only while an entry is open): a floating card that fills the height below the header, at least 28rem and up to 45% of the board wide, separated from the list by a full-height divider; picking another card swaps the content, Esc or ✕ closes it and focus returns to the card.
8. Default sort: most recent activity (`geaendertAm`) first. While a card is open the order is frozen so an edited card doesn't jump away.
9. Filters: a segmented bar of presets with counts (Alle · Laufend · Im Gespräch · Absagen) plus one *Status* menu with a checkbox per status. A selection that matches no preset shows as a single removable chip. Changing the filter closes the open entry.
10. Status is changed with the shadcn Select (Radix), never the native select.
11. Add and edit use one form in a modal on every screen size (full screen on phones), opened by **Neu** in the header, **Bearbeiten** in the detail and the empty state. The open form lives in the URL hash (`#neu`, `#bearbeiten/<id>`), so the browser back button closes it; a directly loaded form URL closes without leaving the site.
12. Only *Firma* is required. Optional fields left empty are stored as empty, so clearing a field in the edit form really clears it (`repo.replace`).
13. Every way out of the form (✕, Abbrechen, Esc, overlay, browser back) asks before throwing away typed input.
14. Amounts accept German and Swiss notation (`65.000`, `65 000`, `65’000`, `85,50`). A link typed without a scheme gets `https://`; only http(s) links are stored.
15. Stack and Lücken are entered as chips: Enter or comma adds, pasted lists are split, duplicates (ignoring case) are refused with a spoken notice, max 50 per list.
16. After saving, the entry is selected (panel or dialog shows it). The form code is a separate chunk, loaded on first open and preloaded on hover/focus of the buttons.
17. Colour scheme: System (default), Hell or Dunkel, picked from an icon menu in the header (sun or moon, chosen by CSS so the static HTML needs no saved value). Saved by next-themes under `bt-theme`. The browser bar colour (`theme-color`) follows the scheme on screen: an inline script sets it before first paint from the saved choice, `ThemeColorSync` keeps it in step afterwards. Moved into Settings with screen 6 (decision 26).
18. Overlays share one hash router (`src/shared/overlay`): `#neu`, `#bearbeiten/<id>` and `#vorbereitung/<id>` are one union, so back closes any of them, switching from one overlay to another replaces the history entry, and a directly loaded overlay closes without leaving the site.
19. *Vorbereitung starten* is a primary button next to *Bearbeiten* in the detail and opens a modal (full screen on phones). The prompt is read-only and in the UI language. It is built from Rolle, Firma, Status (with one focus sentence per status), Stack, Lücken and Notiz; empty fields leave no trace. Ansprechperson, Gehalt and the job link stay out, because the text goes to a third-party service; a hint says when the note is included.
20. *Prompt kopieren* and every assistant link copy the prompt; the links are plain new-tab links to a blank chat (ChatGPT, Claude, Gemini, Le Chat, Copilot), so no popup blocker interferes and Electron can hand them to the browser. If the browser refuses the copy, the prompt is selected for Ctrl/⌘+C and a notice says so.
21. Screen 4 defaults confirmed 2026-12-03: Stack is read as what the job asks for; the note is always included (no opt-out); the prompt wording is fixed (ten questions, five questions for the company, answer in German); the assistants stay ChatGPT, Claude, Gemini, Le Chat (EU option) and Copilot; the dialog ships with the board, not as a lazy chunk; on phones Löschen wraps onto its own line above Bearbeiten and Vorbereitung starten.
22. Empty state: title, two sentences (what it does; data stays on the device, no account, no server; worded for web and desktop), *Erste Bewerbung anlegen* (primary) and *Demo-Daten laden*. After loading the demo, focus moves to the result count, which reads out the new total. The header keeps its counters and filter while empty, so nothing shifts when the first entry arrives.
23. Demo entries keep the id prefix `demo-`. While any are on the board, a notice above the list says so and offers *Demo-Daten entfernen*: it removes only demo entries (also ones the user edited), keeps own entries, closes an open demo entry and offers undo.
24. Screen 5 defaults confirmed 2026-12-03: the header keeps counters, filter and view switch while empty; after the board empties, focus goes to the (empty) result count and the toast carries the message; removing demo data also removes edited demo entries; importing a backup from the empty state waits for Settings.
25. Feedback: every action that changes data confirms itself in a toast (sonner, announced to screen readers). Done = success toast with a check icon; failure = error toast with what to do; a change that can be taken back (status change, delete, removing demo data) gets *Rückgängig*, and the undo is confirmed in turn (`src/shared/feedback/undo-toast.ts`). Undoing a status change puts the whole record back, so the history shows no trace of it.
26. Settings (screen 6) is an overlay at `#einstellungen`, opened from a gear button in the header, which takes the place of the colour scheme menu. Three sections: **Darstellung** (colour scheme as a System / Hell / Dunkel segmented control), **Daten** (how many entries are stored, a hint to back up, export, import, delete all) and **Tastenkürzel** (the `N` switch).
27. Export saves every entry as `bewerbungstafel-YYYY-MM-DD.json` (local date), the same format the repo validates on import. It is disabled while there are no entries.
28. Import checks the file from the outside in and says what is wrong: not a backup, a newer version, damaged, or empty; nothing is written then. With no entries yet it imports straight away; otherwise it asks *Zusammenführen* (add and update; for an entry in both, the file's version wins) or *Ersetzen* (delete everything first), with the counts. Every import can be undone from its toast (the state before is restored as a whole). Also offered on the empty state, where focus moves to the result count afterwards.
29. *Alle Bewerbungen löschen* asks first (Abbrechen has the focus), then removes every entry and offers undo; preferences (colour scheme, view, shortcut) stay. Focus moves to the entry count, since the button disables itself at zero. After a replace or delete, an open entry is closed.
30. `N` opens a new entry only when switched on in the settings (off by default, WCAG 2.1.4). It is ignored with any modifier, on key repeat, while typing or in a select or menu (Radix typeahead), and while any dialog or overlay is open. `⌘,` and `⌘E` are left to Electron, since browsers reserve them.
31. The platform adapter (`src/shared/platform/`) has `saveFile` and `openFile`; the web version uses a Blob download and a file input in the DOM. Preferences beyond the colour scheme live in a small persisted store (`src/shared/preferences/`, key `bt-prefs`) that shares the private-mode-safe storage with the board store.
32. Screen 6 defaults confirmed 2026-12-03: the colour scheme lives only in Settings (the gear replaces the header menu); deleting everything keeps preferences; merging lets the file's version win on the same id; export is disabled at zero entries; an empty backup is refused; "not JSON" and "another app's file" share one message; Settings ships with the board, not as a lazy chunk; on the empty state, import is a ghost button below the other two; import and delete undo use the usual 8-second toast and restore the state before as a whole.
33. Job ads are taken over with a bookmarklet ("Anzeigen übernehmen" in Settings), not by fetching the URL: a static app can't fetch other sites (CORS), and a fetch proxy would be a backend. On the ad's page the bookmarklet reads the first schema.org `JobPosting` in the JSON-LD and opens the app in a new tab at `#uebernehmen/<daten>` (`{v, url, posting, text}`; in `posting` descriptions are dropped and strings cut to 500 characters; `text` holds description, skills and requirements as plain text, cut to 8 000 characters; version 1 without `text` is still read). It sends the raw posting, so mapping fixes in the app reach bookmarklets dragged long ago. The app URL is baked in at drag time.
34. The hand-over only pre-fills the new-entry form: firma, rolle, ort, modus, typ, gehalt (EUR/CHF, year/month/hour), frist and the link, each kept only if it passes the entity schema. Nothing is guessed from page titles; Lücken, status and notiz stay manual (stack is only suggested, see 35); nothing is saved without the user. The form names the filled fields in its description and counts them as changes, so closing asks first. Anything that fails to parse (or exceeds 64 000 characters) opens an empty form with a notice. The parser (`src/features/stellenanzeige/`) is meant to be reused by the Electron version, which can fetch pages itself.
35. Stack suggestions: the app matches the ad's title and texts against a built-in list of about 180 technologies with their spellings (`stellenanzeige/lib/tech-terms.ts`; JS → JavaScript, k8s → Kubernetes). Only dictionary names are suggested, never the ad's own words. Everyday words are left out or matched only in an unambiguous spelling (Go only as Golang, REST and Spring only in that exact case, no C or R). Up to 20 suggestions appear under Stack as chips; a click adds one, "Alle hinzufügen" adds all; nothing is added on its own. Lücken stay manual: they depend on what the user knows, which the ad can't tell. Only JSON-LD is read, so sites without it (Indeed, Greenhouse) get no suggestions; reading the visible page text instead would need another re-drag. A bookmarklet dragged before this sends version 1; the form then shows a highlighted tip box (apart from the notice, still read out with it) saying to delete the old bookmark and drag it again.
36. Job ad hand-over defaults confirmed 2026-12-03 (decisions 33–35): bookmarklet over URL fetch; JSON-LD only; pre-fill without saving; about 180 technologies, REST and Spring only in exact case; up to 20 stack suggestions with *Alle hinzufügen*; old bookmarklets get the highlighted re-drag tip.
37. (Superseded by 38 on 2026-12-03.) Landing intro (screen 7, `src/features/landing/`): a card above the board with a heading, one sentence on what the app does and three points (Alles auf einen Blick · Bleibt in deinem Browser · Ohne Anmeldung). It is always in the static HTML, so it is the first thing painted; a dismissed intro is hidden by CSS (`html[data-intro=aus]`) set by an inline script before first paint, so returning users see no flash and no jump. ✕ dismisses it, moves focus to the result count and confirms in a toast with *Rückgängig* that names where to get it back: a switch *Einführung über der Übersicht zeigen* under Darstellung in Settings (saved in `bt-prefs`). It shows until dismissed, also when entries exist. The Electron build will leave it out once the platform adapter says which platform it runs on.
38. Chosen 2026-12-03: onboarding replaces the landing intro. A first visit opens a short step-by-step page at `/willkommen` (German, du); it can be reopened from Settings. "Saving data" there means keeping it safe, not collecting anything: it explains that entries live only in this browser, asks the browser to keep them (`navigator.storage.persist()`, through the platform adapter; a refusal is normal and explained calmly), explains backup files and sets a backup reminder shown on the board.
39. Chosen 2026-12-03: help pages live in this app under `/hilfe` (German, MDX, same design, part of the static export), not in a separate docs framework or site. Built after onboarding is approved.
40. (Approved 2026-12-03, decision 42.) Onboarding (screen 8, `src/features/onboarding/`): three steps on one page, *Willkommen* (what the app is, three points), *Deine Daten bleiben bei dir* (where data lives, what removes it, *Browser fragen* for persistent storage) and *Sichere ab und zu eine Datei* (where backups are, reminder interval). Each step is announced as "Schritt n von 3" in its `h1`, which takes the focus on Weiter/Zurück; *Überspringen* and the last button lead to the board. Steps are page state, not history entries. A head script sends a first visit of `/` to `/willkommen` with `location.replace` before anything is drawn; it stays put with a hash in the URL (bookmarklet hand-over, overlays), when storage can't be written, after onboarding was shown (marked on first show), and on signs of earlier use (`bt-ui`, `bt-theme`, older `bt-prefs`); the board also marks it as seen once it has entries. Reopened from Settings › Hilfe. A new user has no entries, so the first backup can't be made during onboarding (export is off at zero, decision 27): onboarding explains backups and sets the reminder instead.
41. (Approved 2026-12-03, decision 42.) Backup reminder: Wöchentlich · Alle 2 Wochen (default) · Monatlich · Nie, set in onboarding and in Settings › Daten. A notice above the cards (same look as the demo notice) appears when there are own entries (demo entries don't count), something changed since the last backup, and the interval has passed since the last backup (or since the first entry if there was none). *Jetzt sichern* saves the file right there; *Später* hides it for three days. Every export, from Settings or the notice, records its time in `bt-prefs`. On phones (below `sm`) every choice group (this one, Farbschema, the form's choices) shows its options as separate buttons that wrap, because four German labels don't fit as joined segments in 360px; from `sm` up they stay joined.
42. Onboarding and backup reminder defaults confirmed 2026-12-03 (decisions 40–41): three steps, redirect rules, 2-week default, *Später* = 3 days, wrapping choice buttons on phones. *Browser fragen* stays as built (asked once, on `/willkommen`), also though Chrome often refuses on a first visit.
43. (Approved 2026-12-06.) Help pages (screen 9): `/hilfe` lists five topics, each its own page at `/hilfe/<thema>`: *Bewerbungen eintragen*, *Übersicht und Filter*, *Anzeigen übernehmen*, *Aufs Gespräch vorbereiten*, *Deine Daten und Sicherungen*. Titles and summaries live in `messages.hilfe`, the text in MDX next to the route (`src/app/hilfe/_inhalte/`); the MDX takes button names from `messages` and numbers from the features (21 days, 20 suggestions, 3 days), so the help can't drift from the app. Topic menu beside the text from `md` (chips above it on phones), current page marked with `aria-current`, skip link, *Nächstes Thema* at the end. Packages: `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react`, `@types/mdx`, no remark/rehype or typography plugin, so no Markdown tables. Reached from Settings › Hilfe (*Hilfe-Seiten öffnen*) and from the help overview to the onboarding; no help button in the board header yet. The export writes `hilfe.html` next to a `hilfe/` folder: the host must serve `/hilfe` as `hilfe.html` (or the build switches to `trailingSlash`).

## Tokens

Light / dark; every text pair verified ≥ 4.5:1, control borders (`--input`) ≥ 3:1.

| Token | Light | Dark |
|---|---|---|
| background / card | #F7F7F4 / #FFFFFF | #0F1312 / #171B1A |
| foreground / muted-foreground | #1B1F1E / #5C6462 | #E7ECEA / #9AA4A1 |
| primary (accent) | #0E6F6B | #5CC2BB |
| input (control border) | #878F8C | #6E7875 |

| Tone | Statuses | Light fg/bg | Dark fg/bg |
|---|---|---|---|
| idle | Noch nicht beworben, Anzeige zurückgezogen | #4A5250 / #EFF1F0 | #B4BCB9 / #232827 |
| prepared | Unterlagen fertig | #5B3DB0 / #F0ECFA | #C2B2F5 / #26213A |
| sent | Abgeschickt, Warte auf Antwort | #1C5DA8 / #E9F1FB | #93C1F5 / #1B2635 |
| talk | Gespräch vereinbart, Zweites Gespräch | #835400 / #FBF1DD | #F2C46B / #30271A |
| offer | Angebot | #1C7036 / #E6F4EA | #86D7A0 / #1A2B20 |
| reject | Absage | #B0261C / #FCEBE9 | #F5A39B / #33201F |

Each status also has its own icon (`src/shared/status/meta.ts`), so colour is never the only signal.

Type: Bricolage Grotesque (headings) and Public Sans (body), self-hosted woff2 (OFL), `next/font/local` with metric fallback. Motion: 120 / 200 ms, disabled under `prefers-reduced-motion`. Touch targets ≥ 44px on `pointer: coarse`.

## Rules

- **Follow-up ("Nachfassen fällig")**: status is Abgeschickt, Warte auf Antwort, Gespräch vereinbart or Zweites Gespräch, and the last status change is ≥ 21 days ago.
- **Presets**: Alle = all; Laufend = Abgeschickt … Angebot; Im Gespräch = both Gespräch statuses; Absagen = Absage. The counts always reflect all data, not the current filter.

## Web and Electron

One UI with a platform adapter (`src/shared/platform/`; web version built with the settings screen, decision 31):

| Capability | Web | Electron |
|---|---|---|
| Export / import JSON | Blob download / file input | Native save / open dialog |
| External links | `target=_blank` | `shell.openExternal` |
| Job ad hand-over | Bookmarklet → `#uebernehmen/<daten>` | Not decided: fetch the page and reuse the parser, or keep the bookmarklet with a custom protocol |

- Electron loads the static export over a custom `app://` protocol (stable IndexedDB origin).
- Header becomes the drag region with the macOS window-button (traffic-light) inset.
- Shortcuts: `N` (opt-in, decision 30) and `Esc` on both; `⌘,` (settings) and `⌘E` (export) as Electron menu accelerators only; `/` (search) once search exists.
- The landing intro is web only.
- Lighthouse targets apply to the web build.
- Web and desktop keep separate stores; JSON export/import is the bridge.

## Screen status

| # | Screen | Status |
|---|---|---|
| 1 | Board (header, counters, filter, list, Kanban) | Built |
| 2 | Card detail (dialog < 1024px, docked panel ≥ 1024px) | Built |
| 3 | Add / edit form | Built |
| 4 | Vorbereitung starten | Built |
| 5 | Empty state | Built |
| 6 | Settings | Built |
| 7 | Landing section | Replaced by onboarding (decision 38) |
| 8 | Onboarding (`/willkommen`) and backup reminder | Built |
| 9 | Help pages (`/hilfe`) | Built |
