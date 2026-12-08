---
name: code-conventions
description: Coding and testing rules for Bewerbungstafel (types vs interfaces, enums, feature-based folders, SOLID, no duplication, file size, branching, colocated tests). ALWAYS load this before writing, editing, moving or reviewing any code in this project — components, hooks, stores, schemas, tests or config — even for a one-line change.
---

# Bewerbungstafel code conventions

These rules are binding. Breaking one needs a reason written as a code comment at the spot. Before finishing any change, go through the checklist at the end.

## 1. `type` by default, `interface` only when it earns it

Use `type` for everything:
- props
- data shapes
- unions
- function types
- mapped and conditional types

Data types come from the Zod schema (`type Bewerbung = z.infer<typeof bewerbungSchema>`). Never hand-write a second copy.

```ts
// ✅
type StatusBadgeProps = { status: Status; className?: string };
type Ansicht = "liste" | "kanban";

// ❌ plain props as an interface
interface StatusBadgeProps { status: Status }
```

Use `interface` only when you need what only an interface gives you:
- **Declaration merging or module augmentation**, e.g. adding to a library's types with `declare module "…" { interface … }`.
- **A contract that classes implement or that is extended in many places**, e.g. the platform adapter with a web and an Electron implementation: `interface PlatformAdapter { … }`.

## 2. Enums: pick the form that fits the case

There is no single house style. Choose by what the values must do.

| Need | Use | Example |
|---|---|---|
| Type-only set of values, no runtime list | String literal union | `type Ansicht = "liste" \| "kanban"` |
| Runtime values too (iterate, validate with Zod, map to labels or tones, store in IndexedDB or JSON) | `as const` array or object, with the type derived from it | `const STATUSES = [...] as const; type Status = (typeof STATUSES)[number]` |
| Named keys mapping to values | `as const` object | `const X = { a: 1, b: 2 } as const; type X = (typeof X)[keyof typeof X]` |
| A named set referenced by member name, where the value is an implementation detail (numeric codes, bit flags, codes defined by an external API) | `enum` | `enum ExitCode { Ok = 0, Invalid = 2 }` |

- Never use `const enum`: it breaks with `isolatedModules` and SWC.
- Anything persisted or exported (statuses, modes, currencies) stays an `as const` list. Its string values are the stored format.
- Maps keyed by a union use `satisfies Record<Union, …>`, so adding a member is a compile error until every map handles it.

## 3. Feature-based folders

```
src/
  app/                    routes, layout, providers only; thin, no feature logic
  features/
    <feature>/            board, bewerbung-form, vorbereitung, einstellungen, stellenanzeige, landing
      components/
      hooks/
      lib/                pure logic + its tests
      store/              state used only by this feature
      index.ts            public API of the feature
  shared/                 used by 2+ features
    data/                 schema, db, repo (the Bewerbung entity)
    i18n/
    status/               status meta, StatusBadge, StatusSelect
    choice/               ChoiceGroup segmented control and toOptions
    dialog/               responsive dialog layout, close button, Section
    feedback/             toasts with undo (undoToast), Notice, TippBox
    layout/               pieces of full pages outside the board (Seitentitel)
    overlay/              hash routes for all overlays (#neu, #einstellungen, #bearbeiten/<id>, #vorbereitung/<id>, #uebernehmen/<daten>), open/close, focus return
    platform/             PlatformAdapter (save / open files); web version now, Electron later
    preferences/          persisted app preferences (bt-prefs), e.g. the N shortcut
    tags/                 Tag chip and TagList (stack / luecke)
    theme/                colour scheme list (system / light / dark), browser bar colour
    hooks/
    lib/                  small utilities
  components/ui/          shadcn primitives (generated, path fixed by components.json)
```

Rules:
- A feature imports another feature **only through its `index.ts`**.
- `shared/` never imports from `features/`.
- Code used by one feature lives in that feature. When a second feature needs it, move it to `shared/`; don't import deep into the other feature.
- Small features may skip the subfolders and keep a few flat files. Add the subfolders once a feature has more than about 6 files.
- Tests sit in the same folder as the code they test (`logic.ts` and `logic.test.ts`); see rule 8.
- File names are kebab-case. One main export per component file.

## 4. SOLID, applied to React and TypeScript

- **S, single responsibility:** a component either orchestrates (reads stores and hooks, passes props) or renders (props in, JSX out). Logic goes into hooks; pure computation goes into `lib/` functions that are tested without React.
- **O, open/closed:** extend by data, not by editing branches. Example: `STATUS_META` (tone, icon, Kanban group per status) instead of `if (status === …)` spread across components. A new status is a new entry, not edits in five files.
- **L, Liskov substitution:** wrappers around a primitive accept and forward its props (`...props`, `className`). A `StatusSelect` behaves like a Select wherever one is expected.
- **I, interface segregation:** props ask for what the component uses. Pass `status` instead of a whole `Bewerbung` when only the status is shown. Keep stores sliced and select narrowly: `useUi((s) => s.filter)`.
- **D, dependency inversion:** features depend on abstractions that are injected:
  - storage through `createRepo(db, clock)`
  - time through a `now` or clock parameter
  - web vs Electron through the platform adapter

  Components never call `indexedDB`, `Date.now()` in logic, or `window.open` directly.

## 5. No duplication

- **Search first.** Before writing a helper, search for an existing one (`grep -rn` for the idea, not just the name).
- **Generalize in place.** If something close exists, extend it to cover both cases and move it to the lowest common place: the feature's `lib/` for one feature, `shared/` for two or more. Update every caller.
- **Never copy and tweak.** Two copies that differ by a parameter means a missing parameter.
- **Single sources of truth:**

  | What | Where |
  |---|---|
  | Data types | Zod schema |
  | UI strings | `i18n` |
  | Status look | `STATUS_META` |
  | Design values | CSS tokens |

- **Repeated JSX patterns** (three or more) become a component. Repeated class strings become a variant (`cva`) or a component.

## 6. Small files

- **Hard limit: 300 lines per file.** Aim for components under about 150 lines and hooks or lib files under about 200.
- **Split by responsibility, not at random:** sub-components, a hook for the logic, pure functions in `lib/`.
- **Allowed exceptions** (still split by feature once they grow):
  - generated code (`components/ui`)
  - message catalogs (i18n)
  - seed or demo data
  - a test file that mirrors one module

  Anything else over 300 lines needs a comment at the top saying why it can't be split.

## 7. Little branching, and clean when it's there

- **Guard clauses and early returns** instead of nested `if`. No `else` after `return`.
- **Lookup maps instead of `if`/`switch` chains on a union:** `const LABEL = { … } satisfies Record<Status, string>`, then `LABEL[status]`.
- **Discriminated unions:** when a `switch` is truly needed, make it exhaustive with a `never` check in `default`.
- **No nested ternaries.** One level of ternary in JSX is fine. Beyond that, extract a variable, a map or a small component.
- **Booleans directly:** `return a > b`, not `if (a > b) return true; else return false`. Use `??` and `?.` instead of null checks.
- **Conditional rendering:** `{cond && <X/>}` for one branch. Two different layouts become two components, picked by a map or a single ternary.

```ts
// ❌
if (tone === "offer") cls = "bg-green"; else if (tone === "reject") cls = "bg-red"; else cls = "bg-grey";
// ✅
const TONE_CLASS = { offer: "bg-green", reject: "bg-red", idle: "bg-grey" } satisfies Record<Tone, string>;
const cls = TONE_CLASS[tone];
```

## 8. Testing

Stack:
- Vitest
- React Testing Library with `@testing-library/user-event`
- `fake-indexeddb` (loaded in `vitest.setup.ts`)

### Where tests live

- **Next to the file they test, same folder, same name:**
  - `repo.ts` → `repo.test.ts`
  - `board-header.tsx` → `board-header.test.tsx`
- No `__tests__` folders and no central `tests/` directory.
- **One test file per module.** A component's tests don't go in a shared "ui" test file. If a test file nears 300 lines, the module under test is probably too big: split the module, and its tests follow.
- **Shared test helpers live next to the code they describe**, never copied between test files:
  - entity factories in `shared/data/test-utils.ts`, e.g. `makeBewerbung(overrides)`
  - render helpers in `shared/lib/test-utils.tsx`

  Test-only files never get imported by app code.

### What must be tested

| Code | Test |
|---|---|
| Pure logic in `lib/` (filter, sort, counters, follow-up, prompt builder) | Every branch and edge case: empty input, boundaries such as day 20/21, ties in sorting |
| Zod schemas | Valid input with defaults, each rejection rule, round trip of export/import |
| Storage (`repo`) | Against `fake-indexeddb` with a fresh database per test: create, update, history, delete/restore, import modes |
| Hooks with logic | `renderHook` with injected dependencies |
| Components | Behaviour and accessibility as a user sees it: names, roles, `aria-expanded`, focus moves, keyboard (Esc, Tab), what changes after an action |

- **A bug fix starts with a failing test** that reproduces it.
- **A new exported function or component ships with its tests** in the same change.
- **Don't test:** shadcn primitives, styling or class names, or third-party library behaviour.

### How to write them

- **Query like a user:**
  1. `getByRole` with `name`
  2. `getByLabelText`
  3. `getByText`

  `querySelector`, `container` and `data-testid` are a last resort, with a comment saying why.
- **Interact with `userEvent`**, not `fireEvent`. Await every interaction.
- **Deterministic:**
  - inject a fixed `now` or clock, never depend on the real date
  - use `vi.useFakeTimers()` only when a test is about time passing
  - no network, no randomness without a seed
- **Isolated:** reset Zustand stores and use a fresh database in `beforeEach`. No test depends on another test's order or leftovers.
- **Mock only boundaries:** clock, platform adapter (file dialogs, external links), clipboard, `matchMedia`. Never mock our own modules to make a test pass; inject the dependency instead (rule 4, D).
- **Structure:**
  - `describe("<unit>")` → `it("<does what> when <condition>")`, in English
  - arrange → act → assert, one behaviour per `it`
- **No snapshot tests.** Assert the specific thing that matters.
- **Typed fixtures:** build test data with the factory and only override the fields the test is about. Never hand-write full objects inline.

### Running

- `pnpm test` runs once and must pass before finishing.
- `pnpm test:watch` runs while working.
- A failing or skipped test is never left behind. No `it.only`, and no `it.skip` without a comment saying why.

## Checklist before finishing a change

1. Only `type`, unless rule 1 allows an `interface`.
2. Enum form fits the case (rule 2).
3. Files are in the right feature, or in `shared/`. No deep imports across features.
4. Searched for existing helpers, components and strings. Nothing is duplicated.
5. Every touched file is ≤ 300 lines. Check with `wc -l`.
6. No `else` after `return`, no nested ternaries, unions handled by maps or exhaustive switches.
7. New or changed behaviour has tests next to the file (rule 8). Queries are by role or label, and fixtures come from the factory.
8. `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` all pass (pnpm is the package manager; there is no package-lock.json).
