# Console Part B: the campus console UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the form-style home page with the approved console: a fictional Philippine campus seen from above, with cameras that follow the settings. A huge headline shows the current event, the record lists what the system wrote down, the settings sit in a rail, and the audit scores are always visible. It runs on the existing model and the Part A simulated day.

**Architecture:** Pure geometry and camera logic live in `src/components/console/campus.ts`, which is tested. React components in `src/components/console/` compose it. Colours become semantic tokens in `global.css`. The prototype (`src/pages/prototype.astro`, `src/components/proto/`) is deleted at the end. Its look is the approved reference.

**Tech Stack:** Astro 7, React 19, Tailwind v4 tokens, shadcn RadioGroup, lucide, Vitest + Testing Library (jsdom).

**Spec:** `docs/superpowers/specs/2026-11-24-console-redesign-design.md`, with the visual decision recorded in its "Visual direction" section, plus `PRODUCT.md`.

## Global Constraints

- **Semantic tokens only.** No raw hex in components; SVG fills use `var(--color-…)`. One font (Atkinson Hyperlegible Next). lucide icons.
- **Nothing is lost from the current simulator:**
  - URL state, share link, pin/compare with `cmp=`
  - presets, flags, the full fired-rules list (`#rules`), `role="meter"` scores with beyond-scale text
  - the phone score bar, keyboard operation
- **Settings and scores are visible without scrolling** at 1366×650 and above (the owner's window is about 1568×698).
- **Nothing on the page moves while the day plays** except the scene, the headline text and the record. The headline area has a fixed height.
- **Reduced motion:** no animation. "Play the day" shows the whole day at once, and the view never auto-zooms.
- **The campus is fictional.** No real university names or marks. Labels are generic.
- **Every record entry links to the rule behind it** (`modelHref` of its first cited rule).
- **Hypothetical values are labelled where the scores are.**

## Review Focus

1. A pinned setup plus a setting change: the record marks *new* and *gone* entries against the pinned day, not the previous change. Pinned by `record marks entries against the pinned day`.
2. A malformed share URL: the page loads with defaults and a sensible day (Part A covers the model side). Pinned by `bad url falls back to defaults`.
3. Reduced motion: Play shows the whole day immediately. Pinned by `reduced motion shows whole day on play`.
4. An event whose place has no map position: it must still appear in the record, and the map shows no marker. Pinned by `every event place has a map position`, which makes it impossible.
5. Very long headline text: no layout shift. Checked visually at desktop and phone, with a fixed-height headline region.

---

### Task 1: Campus geometry (pure, tested)

**Files:** Create `src/components/console/campus.ts`, `src/components/console/campus.test.ts`

**Interfaces, produces:**
- `type Pt = [number, number]`
- `rotPt(x, y, r): Pt`, `isoRaw(x, y, z?): Pt`
- `OVAL`, `BUILDINGS`, `SPOKES`, `ACACIAS`, `PLACE: Record<string, Pt>`, `ROUTES`, `OVAL_ROUTE`, `along(route, f): Pt`
- `type Cam = { x; y; dir; r; spread }`, `camerasFor(config: Config): Cam[]`

All values are copied from the approved prototype `CampusMap.tsx`.

- [ ] Tests:
  - `every event place has a map position`: every `eventRules[].place` is a key of `PLACE`.
  - `cameras follow the settings`: 1:N + cloud gives 12 cameras, and every `r ≥ 1.8`. 1:1 gives 3 cameras, each `r ≤ 1.5`. On-device (any matching) gives 3 cameras, each `r ≤ 1`.
  - `four rotations return to the start`: `rotPt` applied 4 times returns the original point.
  - `along stays on the route`: `along(route, 0)` is the route's first point, and `along(route, 0.999)` is within 0.1 of the last.
- [ ] Run them and watch them fail, implement, then pass. Commit `feat(console): campus geometry`.

### Task 2: Console tokens

**Files:** Modify `src/styles/global.css`

- [ ] Add to `@theme`/`:root` these semantic colour tokens, with the values from the prototype palette: `--color-scene`, `--color-scene-deep`, `--color-scene-edge`, `--color-scene-grid`, `--color-roof`, `--color-wall-left`, `--color-wall-right`, `--color-road`, `--color-road-line`, `--color-avenue`, `--color-lawn`, `--color-lawn-deep`, `--color-canopy`, `--color-canopy-lit`, `--color-alarm` (hot), `--color-alarm-soft`, `--color-relief` (help), `--color-gain`, `--color-sheet` (record paper), `--color-sheet-ink`, `--color-stamp`.
- [ ] `pnpm check` passes. Commit `style(console): scene tokens`.

### Task 3: Console behaviour (tests first)

**Files:** Create `src/components/console/Console.tsx`, `Headline.tsx`, `Record.tsx`, `SettingsRail.tsx`, `Audit.tsx`, `useDay.ts`, `Console.test.tsx`. Port the assertions of `Simulator.test.tsx`.

**Interfaces, consumes:**
- `simulateDay` and `diffDays` (Part A)
- `evaluate`
- `searchToConfig`, `searchToCompare`, `configToSearch`
- `modelHref`, `band`

`useDay(config, reduceMotion)` returns `{ clock, playing, play(), pause(), showAll(), seen, current }`.

- [ ] Tests (jsdom):
  - `seven settings are radiogroups named by variable label`.
  - `changing an option updates the privacy meter`: same values as the old test, 75 → 45.
  - `beyond-scale text with Security-max`.
  - `url follows the settings`.
  - `bad url falls back to defaults`.
  - `show whole day lists every event`.
  - `changing a setting marks new entries and shows gone ones`.
  - `record marks entries against the pinned day`.
  - `record entries link to their rule`.
  - `reduced motion shows whole day on play`.
  - `headline announces politely` (`aria-live="polite"`).
- [ ] Implement, pass, commit `feat(console): console shell, record, settings, audit`.

### Task 4: Campus scene

**Files:** Create `src/components/console/CampusScene.tsx`, ported from the prototype onto tokens and `campus.ts`.

- [ ] Test: the scene's accessible name includes the camera count, which changes from 12 to 3 when switching to 1:1.
- [ ] View controls: zoom ±, rotate, follow events, reset. Drag pans, wheel zooms. Following only when playing and motion is allowed. Commit `feat(console): campus scene`.

### Task 5: Page integration and cleanup

**Files:**
- Modify `src/pages/index.astro`, and `src/layouts/Base.astro` (add a full-bleed option)
- Delete `src/pages/prototype.astro`, `src/components/proto/`
- Delete `src/components/sim/Simulator.tsx`, `Simulator.test.tsx`, `DecisionPanel.tsx`, `IndicatorMeter.tsx` and `PresetBar.tsx` when unused
- Keep `FiredRules` and `Flags` for `#rules`

- [ ] The home page renders the console full-bleed. Below it are the rules and notes, and a short intro linking to Overview.
- [ ] `pnpm check`, `pnpm build`, and `pnpm test` (including the dist link crawl) all pass. Commit `feat: console becomes the home page`.

### Task 6: Seen and judged

- [ ] Chrome desktop (the owner's window), and Playwright at 390×844 for phone, announced first.
- [ ] States: first load, playing, end of day, 1:1, pinned + change, Privacy-first, reduced motion, phone.
- [ ] Fix what's seen in one batch, then a final review agent. Commit.
