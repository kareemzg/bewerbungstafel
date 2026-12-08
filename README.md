# Bewerbungstafel

A free job application tracker for German-speaking job seekers (Germany, Austria, Switzerland). It keeps every application on one board, from first draft to offer.

Everything stays in your browser. There is no account, no backend, no analytics and no tracking. Your entries live in your browser's storage (IndexedDB) and leave your device only when you save a backup file yourself.

The interface is in German.

## Features

- **Board:** list and Kanban views, counters, filter presets and a status filter.
- **Applications:** company, role, location, work mode, salary range (EUR or CHF), deadline, link, tech stack, skill gaps and notes. Status changes, deletes and imports can be undone.
- **Job ad import:** a bookmarklet reads the structured job data many job sites publish (schema.org `JobPosting`) and pre-fills a new application, including tech stack suggestions. Nothing is sent to a server.
- **Interview preparation:** builds a prompt from an application that you copy into the AI assistant of your choice. The app never calls an AI service itself.
- **Backups:** export to and import from a JSON file, with an optional reminder to save a backup regularly.
- **Onboarding and help:** a short introduction at `/willkommen` and help pages at `/hilfe`.
- **Accessibility:** aims for WCAG 2.1 AA, with full keyboard support, light and dark mode, and layouts for phones and desktops.

## Getting started

You need [Node.js](https://nodejs.org) 20.9 or newer and [pnpm](https://pnpm.io) 10.

```bash
pnpm install
pnpm dev
```

Then open <http://localhost:3000>.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Starts the development server |
| `pnpm build` | Builds the static site into `out/` |
| `pnpm start` | Serves the built `out/` folder locally |
| `pnpm lint` | Runs ESLint |
| `pnpm typecheck` | Checks types with TypeScript |
| `pnpm test` | Runs the tests once (Vitest) |
| `pnpm test:watch` | Runs the tests in watch mode |

## Deployment

`pnpm build` writes a fully static site to `out/`, which any static host can serve. The host must serve pages without the `.html` extension: for example, `/hilfe` must return `hilfe.html`. Many static hosts do this by default; check yours before you deploy.

The live version runs on GitHub Pages at <https://kareemzg.github.io/bewerbungstafel/>. Every push to `main` runs the checks and deploys through [`.github/workflows/pages.yml`](.github/workflows/pages.yml). To serve the app under a subpath, set `NEXT_PUBLIC_BASE_PATH` when building, for example `NEXT_PUBLIC_BASE_PATH=/bewerbungstafel pnpm build`.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router, static export), TypeScript
- [Tailwind CSS](https://tailwindcss.com) 4, [shadcn/ui](https://ui.shadcn.com) on Radix, [lucide](https://lucide.dev) icons
- [Dexie](https://dexie.org) (IndexedDB), [Zustand](https://zustand.docs.pmnd.rs), [Zod](https://zod.dev), [React Hook Form](https://react-hook-form.com)
- MDX for the help pages
- [Vitest](https://vitest.dev), [Testing Library](https://testing-library.com) and fake-indexeddb for tests

## Project structure

```
src/
  app/            routes and layout
  features/       one folder per feature (board, bewerbung-form, vorbereitung, ...)
  shared/         code used by several features (data, i18n, status, ...)
  components/ui/  shadcn/ui components
docs/
  design-plan.md  design decisions and screen status
```

## Contributing

Issues and pull requests are welcome. The coding and testing rules are in [`.claude/skills/code-conventions/SKILL.md`](.claude/skills/code-conventions/SKILL.md), and the design decisions are in [`docs/design-plan.md`](docs/design-plan.md). Before opening a pull request, make sure `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` all pass.

## License

[MIT](LICENSE) © 2026 Kareem Zghaer
