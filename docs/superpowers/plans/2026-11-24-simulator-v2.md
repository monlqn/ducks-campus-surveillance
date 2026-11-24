# Simulator v2 (phase B) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `/simulator/` as a designed product: a console bar, a rules summary line, a settings drawer (side sheet on desktop, draggable bottom sheet on phone), the campus large with the headline in its own band, an instrument panel, the record as a timeline, the sections below on paper, and redrawn campus art, with every current behaviour kept.

**Architecture:** The model, day, URL and play logic are untouched. `Console.tsx` keeps owning state and is re-laid out; the settings leave the page column for `RulesDrawer`, which shows the existing `SettingsRail` (made controllable, chips only in the open row) inside a shadcn `Sheet` at 1024px and wider and a shadcn `Drawer` (vaul) below. New small components: `ConsoleBar`, `RulesSummary`, `RulesDrawer`, hook `useMediaQuery`, helper `ruleLabel`.

**Tech Stack:** Astro 7, React 19, Tailwind v4 tokens in `src/styles/global.css`, shadcn (radix-nova) + `radix-ui`, new dependency `vaul` via the shadcn Drawer, lucide, Vitest + Testing Library (jsdom).

**Spec:** `docs/superpowers/specs/2026-11-24-simulator-v2-design.md`

## Global Constraints

- Semantic tokens only (no raw palette classes or hex in markup); one font; lucide icons; extend shadcn/Radix primitives by variant, never a one-off in a page.
- Weights in the console: 400 body, 500 labels and headings, 600 for the event headline, score numbers and record names. Never 700-900. No uppercase tracked labels; group labels sentence case, 13px, muted.
- Radius: `--r-lg` (20px) outer panels, 12px inner panels and cards, pills only for buttons and chips.
- Alarm (`--alarm`) is a fill only (buttons, harm dots, low band, losses), never text on cobalt. Numbers and words in ink.
- Effect chips appear only in the open settings row and in the "What the rules did" rows. Closed rows show name and chosen value only.
- `src/model/*` unchanged. `PLACE`, `ROUTES`, `camerasFor` positions unchanged.
- The stamp keeps its shape and the `--stamp` token (owner's open decision).
- No real university marks, real campus layout, landmarks or photographs of people.
- Before writing a control: `ls src/components src/components/ui`, `ls node_modules/<lib>`, and read the component's docs page (shadcn Sheet, shadcn Drawer, vaul) — say what each returned.
- Never invoke the impeccable skill. No publish or push without the owner's yes.

## Review Focus

1. A rule changed from inside the open drawer updates the URL, the meters and the record's NEW/GONE marks exactly as a change does today (tested in Task 5: `choosing in the drawer marks the record`).
2. Opening the drawer from a summary item opens that row, and closing returns focus to that same summary item, not to "Change the rules" (Task 4: `summary item opens its row and gets focus back`).
3. A setup that matches no case shows "Your own" in the select, and picking a case from the select applies it and shows its note (Task 5: `the setup select loads a case and shows your own otherwise`).
4. A GONE record entry that is the focus never shows a rule link (its rule no longer applies) (Task 2: `a gone entry carries no rule link`).
5. The phone sheet's rows scroll inside the sheet without dragging the sheet closed (vaul `data-vaul-no-drag` is not needed on scroll areas, but the content must be the scroll container): checked by hand in Task 8 at 390x844, listed in the hand-check table.

---

### Task 1: Primitives — Sheet, Drawer (vaul), `useMediaQuery`

**Files:**
- Create (by CLI): `src/components/ui/sheet.tsx`, `src/components/ui/drawer.tsx`
- Create: `src/hooks/use-media-query.ts`
- Test: `src/hooks/use-media-query.test.ts`

**Interfaces:**
- Produces: `useMediaQuery(query: string): boolean` (false during SSR and until mounted; listens to `change`). shadcn exports `Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetClose` and `Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerClose` as generated.

- [ ] **Step 1:** Read the shadcn Sheet and Drawer docs and vaul's README; note the props used later (`open`, `onOpenChange`, `side`, Drawer `direction`).
- [ ] **Step 2:** `pnpm dlx shadcn@latest add sheet drawer` — confirm `vaul` lands in `package.json` dependencies and both files compile (`pnpm check`). Restyle the generated surfaces only through tokens (`bg-scene-deep`, `text-white`, `--r-lg` top corners on the drawer); no other edits to generated logic.
- [ ] **Step 3: Write the failing test** in `use-media-query.test.ts` (jsdom):

```ts
test('follows the media query and its change events', () => { /* mock matchMedia with a listener store; render hook via renderHook; expect false→true after firing change */ });
test('is false when matchMedia is missing', () => { /* delete window.matchMedia; expect false */ });
```
- [ ] **Step 4:** Run `pnpm vitest run src/hooks/use-media-query.test.ts` — FAIL (module missing).
- [ ] **Step 5:** Implement `useMediaQuery` with `useSyncExternalStore` (server snapshot `false`).
- [ ] **Step 6:** Run the test — PASS; `pnpm check` 0 errors.
- [ ] **Step 7: Commit** `feat: sheet and drawer primitives, useMediaQuery`.

### Task 2: The record as a timeline; one named rule link

**Files:**
- Modify: `src/components/sim/format.ts` (add `ruleLabel`), `src/components/console/Record.tsx`
- Test: `src/components/sim/format.test.ts` (create if absent), `src/components/console/Headline.test.tsx` (Record section)

**Interfaces:**
- Produces: `ruleLabel(anchor: string): string` — for `<variable>-<option>` returns the option's `label`; for an interaction id (`I1`…) returns `"I1. <title>"`; unknown anchors return the anchor.
- `Record` props unchanged in shape; the rule link renders only for `selectedId === e.id && change !== 'gone'`, text `Read the rule: {ruleLabel(e.cites.rules[0])}`.

- [ ] **Step 1: Failing tests:**

```ts
expect(ruleLabel('matching-one-to-many')).toBe(model.variables.find(v=>v.id==='matching')!.options.find(o=>o.id==='one-to-many')!.label);
expect(ruleLabel('I1')).toBe('I1. Crowd scanning makes human review matter more');
expect(ruleLabel('nope')).toBe('nope');
// Record: only the selected entry has a link, named after its rule
// a gone entry carries no rule link (render rows=[{event, change:'gone'}], selectedId=event.id → no link)
```
- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** Implement `ruleLabel`. Redraw `Record`: paper panel `rounded-[var(--r-lg)]`; header "The record" weight 500 at 20px, the explainer muted 13px, baseline line weight 500; list as a timeline — a fixed 44px time gutter (tabular, muted), a 1px vertical hairline (`bg-sheet-rule`) with a 10px outcome dot per entry (`harm` `bg-alarm`, `help` `bg-relief` ringed `ring-1 ring-sheet-ink/20`, `gain`/`neutral` `bg-sheet-muted`), name weight 600 in ink (no alarm text), stamp unchanged, NEW/GONE marks unchanged; the selected entry gets `bg-sheet-rule/60` and its rule link (`link` class, 13px, weight 500, ink).
- [ ] **Step 4:** Run all tests; update `Console.test.tsx` `record entries link to their rule` to click the `gate-1to1` entry first, then expect the link name `/Read the rule: 1:1 verification at a gate/` and its href `/model/#matching-one-to-one`. PASS.
- [ ] **Step 5: Commit** `feat: record as a timeline with one named rule link`.

### Task 3: SettingsRail controllable, quiet closed rows, new type voice

**Files:**
- Modify: `src/components/console/SettingsRail.tsx`
- Test: `src/components/console/Console.test.tsx` (helpers) and a new `SettingsRail.test.tsx`

**Interfaces:**
- Produces: `SettingsRail({ config, onChange, onPreset, openId, onOpenIdChange })` — `openId: VariableId | null`, `onOpenIdChange(id: VariableId | null): void`; uncontrolled fallback removed (the drawer owns it). Each row header button gets `id="row-<variableId>"` so the drawer can focus it.

- [ ] **Step 1: Failing tests** (`SettingsRail.test.tsx`): `closed rows show no effect chips` (render with `openId=null`; no element whose text matches `/[+−]\d+$/` inside row headers); `the open row is the one passed in` (`openId='matching'` → radiogroup "Matching mode" present, others absent); `clicking a header asks to open it` (`onOpenIdChange` called with the id).
- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** Implement: remove `EffectChips` from closed headers; header = label (13px, 500, muted, wraps) and value (14px, 600, ink white, `whitespace-nowrap ml-auto`, wraps below when needed — keep the break-ui fix); group headings sentence case 13px 500 muted (no `uppercase tracking`); presets 2x2 grid as `rounded-[12px]` cards weight 500 with `aria-pressed`; open row: question 14px, option `RadioGroupCard`s with chips (unchanged primitive). Replace every `font-bold/extrabold/black` in the file with the Global Constraints weights.
- [ ] **Step 4:** Run — PASS (Console tests may fail until Task 5 wires the drawer; run only the new file here).
- [ ] **Step 5: Commit** `refactor: settings rail controllable with quiet closed rows`.

### Task 4: `RulesDrawer` and `RulesSummary`

**Files:**
- Create: `src/components/console/RulesDrawer.tsx`, `src/components/console/RulesSummary.tsx`
- Test: `src/components/console/RulesDrawer.test.tsx`

**Interfaces:**
- Consumes: `useMediaQuery` (Task 1), `Sheet*`/`Drawer*` (Task 1), `SettingsRail` (Task 3), `SHORT_OPTION`.
- Produces:
  - `RulesSummary({ config, onOpen }: { config: Config; onOpen: (id: VariableId, trigger: HTMLElement) => void })` — one horizontal row of seven buttons, each `aria-label="Change <variable label>, now <short option>"`, visible text the short option; thin dividers; one line, `overflow-x-auto` (never wraps).
  - `RulesDrawer({ open, onOpenChange, openId, onOpenIdChange, returnFocus, config, onChange, onPreset })` — `returnFocus: HTMLElement | null` receives focus on close. Title "Change the rules", description "Changes apply at once; the record marks what changed." Desktop (`useMediaQuery('(min-width: 1024px)')`): `Sheet side="right"`, content width 420px. Below: `Drawer` (vaul, bottom), `max-h-[85svh]`, scrollable body, `pb-[max(1rem,env(safe-area-inset-bottom))]`. Body is `<SettingsRail …/>` in both.
  - On open with `openId`, the row header `#row-<openId>` is scrolled into view and focused.

- [ ] **Step 1: Failing tests** (matchMedia mocked wide): `opens as a dialog titled Change the rules`; `summary item opens its row and gets focus back` (click "Change matching mode…", expect radiogroup "Matching mode"; press Escape; expect that summary button focused); `Escape closes and returns focus to Change the rules` (render with `returnFocus` set to a button); phone (matchMedia narrow): `renders the bottom sheet with the same rows` (dialog present, radiogroup available after opening a row).
- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** Implement both components. Motion on the desktop Sheet: 240ms ease-out in, 200ms out, `motion-reduce:` fade only (override the generated classes via the Sheet's `className`, keep its logic).
- [ ] **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: rules drawer and rules summary`.

### Task 5: `ConsoleBar` and the new console layout

**Files:**
- Create: `src/components/console/ConsoleBar.tsx`
- Modify: `src/components/console/Console.tsx`, `src/components/console/Headline.tsx` (weight 600 only), `src/components/console/Audit.tsx` (number weight 600), `src/components/console/Console.test.tsx`

**Interfaces:**
- Consumes: `RulesSummary`, `RulesDrawer` (Task 4), `Record` (Task 2).
- Produces: `ConsoleBar({ config, onPreset, onOpenRules, playing, onPlay, onPause, onShowAll, showAllDisabled, clockStarted })` — CampusID mark + "fictional system"; a native `<select aria-label="Setup">` listing the four presets plus "Your own" (selected and disabled when no preset matches; uses the existing `same()` comparison moved to `src/model/url.ts` or kept local); secondary "Change the rules" (lucide `SlidersHorizontal`); primary Play/Pause/Resume and "Show whole day" with the existing labels and `aria-disabled` behaviour.

- [ ] **Step 1: Update test helpers and add failing tests** in `Console.test.tsx`: `wide` matchMedia by default (`(min-width: 1024px)` matches); `pick(group, option)` = open drawer via "Change the rules" if no dialog, open row, choose, press Escape; `meter()` used only with the drawer closed. New tests: `the setup select loads a case and shows your own otherwise`; `choosing in the drawer marks the record` (pick Matching mode → 1:N; record has `[data-change="new"]`); `the rules summary names every current choice` (seven buttons with "now <short>" in the accessible name). Keep every existing test's assertions; only their way of reaching controls changes.
- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** Rebuild `Console.tsx` layout (desktop): console bar; summary line; main grid `lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]`; left column = headline band (no longer absolute over the map), campus (flex-1), day track, instrument panel (Audit + footnote + `#rules` link + Pin/Copy as quiet text buttons with icons); right column = Record. Phone order per spec: bar, summary (scrolls sideways), headline, campus square, day track, sticky score strip (keep), record, below sections. Drawer state: `rulesOpen`, `openId`, `returnFocus` in `Console`.
- [ ] **Step 4:** Run full suite — PASS; `pnpm check` 0 errors.
- [ ] **Step 5: Commit** `feat: console bar and the two-column console`.

### Task 6: The sections below, on paper

**Files:**
- Modify: `src/components/sim/FiredRules.tsx`, `src/components/sim/Flags.tsx`, `src/components/console/Console.tsx` (wrapper)
- Test: `src/components/console/Console.test.tsx`

- [ ] **Step 1: Failing test:** `every fired rule links to its model anchor` — each row in "What the rules did" has a link whose href ends `/model/#<anchor>`; `each note links to its model note` — `/model/#note-<flag id>`.
- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** Implement: wrapper `wrap` + `.paper rounded-[var(--r-lg)] px-6 py-10 md:px-14` on `bg-scene`; two columns on `lg`; rule rows as in `RuleCard`'s left column (trigger 13px muted, title 17px 500, `EffectChips size="md" onLight`); notes as `rounded-[16px] bg-muted` panels with title 500 and body 15px; headings and order unchanged ("What the rules did", "Legal and policy notes").
- [ ] **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: rules and notes below the console on paper`.

### Task 7: Campus art and controls

**Files:**
- Modify: `src/components/console/CampusScene.tsx`, `src/styles/global.css` (only if a new scene token is needed, e.g. `--facade`, `--walkway`; declared in both `:root` and `@theme`)
- Test: `src/components/console/campus.test.ts`, `Console.test.tsx`

- [ ] **Step 1: Failing tests:** `camera count unchanged` (existing test stays green); `controls are one labelled toolbar` (`getByRole('toolbar', { name: 'Map' })` contains buttons Zoom in, Zoom out, Rotate, Follow events, Reset view); `place labels are sentence case` (every `<text>` label in the scene equals its `PLACE` key's display name, none fully uppercase).
- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** Implement per spec "The campus art": roof line and facade bands on buildings (two wall tones), covered walkways between lecture hall, IS 201, library and admin, canopy trees by the oval, flagpole on the quadrangle, covered court by the gym, canopy on the canteen, jeepney stop kept; labels 12px 500 on paper tags; camera glyph + translucent alarm cone. Geometry constants and `PLACE` untouched. Toolbar: one rounded group, lucide icons, `title` + `aria-label` per button.
- [ ] **Step 4:** Run — PASS.
- [ ] **Step 5:** Landing hero pass: view `/` at the owner's window size and at 390x844 (Playwright, said first); adjust only `HeroArt` crop/zoom/card position if the new art needs it.
- [ ] **Step 6: Commit** `feat: redrawn fictional campus and map toolbar`.

### Task 8: Look, judge, finish

- [ ] **Step 1:** Owner's Chrome at their window size: every stress state (`?data=` demo, worst, empty, one, all), the drawer open on each group, a case loaded, a setup pinned, playing and ended. Then Playwright 390x844: bottom sheet open, dragged closed, rows scrolling inside it (Review Focus 5). Dark scheme once.
- [ ] **Step 2:** Write the verdict ("would this embarrass me in a pitch") and the seen/unseen list; fix what it finds.
- [ ] **Step 3:** `pnpm check`, `pnpm vitest run`, `pnpm build` — all green; run the landing gate checker standalone (`consistency.mjs`) once to confirm the hero did not regress.
- [ ] **Step 4: Commit** `chore: simulator v2 verified` and hand over.
