# Campus Surveillance Ethics Simulator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static Astro site on GitHub Pages where visitors make 7 decisions about campus facial recognition and a transparent rule-based model moves 6 indicators, with every rule explained and referenced.

**Architecture:** One data-shaped model file (`src/model/model.ts`) is the single source of truth: a pure `evaluate()` engine computes from it, the React simulator island renders it, the "How the model works" page renders it, and Vitest acceptance tests check it. Prose pages are Markdown in a content collection. No backend; state lives in the URL.

**Tech Stack:** Astro (latest stable) + `@astrojs/react` · React · Tailwind CSS v4 (`@tailwindcss/vite`) · shadcn/ui (Astro install path) · lucide-react · Vitest · GitHub Actions → GitHub Pages · pnpm.

**Spec:** `docs/superpowers/specs/2026-11-23-campus-surveillance-simulator-design.md` (read sections 7, 8, 11, 12a before any task).

## Global Constraints

- Indicators: `EQ` Equity and Social Justice · `GV` Technology Governance and Responsible Innovation · `SU` Computing and Sustainability · `PR` Privacy and Digital Rights · `CS` Cybersecurity · `EF` Effectiveness. Higher is better, baseline 50, displayed clamp 0–100.
- Effect sizes only from {±5, ±10, ±20} on options; interactions may also use ±15.
- Every numeric value is labelled hypothetical in the UI.
- No webcam, uploads, backend, database, analytics, trackers, or third-party font CDNs (self-host the font).
- Semantic tokens only (no raw palette classes or hex in markup); shadcn primitives extended by variant; one font; lucide icons only; no toast library unless a task needs one.
- Every internal link/asset goes through `import.meta.env.BASE_URL` (site served at `https://monlqn.github.io/ducks-campus-surveillance/`).
- Citations resolve only to keys in `src/model/references.ts`; any new source must first be added to `knowledge-base/evidence.md` as VERIFIED. Never state that the DPA lists biometrics as sensitive personal information.
- Public repo + Pages is outward-facing: confirm with the owner immediately before the first push.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A shared link with an unknown, missing, or old option id → each bad variable falls back to its default; the page never crashes (test in Task 4).
2. Site under the `/ducks-campus-surveillance/` base path → every nav link, asset, and preset link resolves; nothing 404s (built-output link check in Task 9).
3. A classmate edits `model.ts` with a typo (unknown reference key, off-scale effect, missing rationale) → `pnpm test` fails and the deploy workflow refuses to publish (tests in Task 3, workflow gate in Task 9).
4. A 360px-wide phone → decisions and dashboard usable with no horizontal scroll (Chrome check in Task 10).
5. Keyboard-only and screen-reader use → every decision is a labelled radio group operable by arrow keys; each indicator exposes its name, value, and "beyond scale" note as text (assertions in Task 6).

---

## File Structure

```
astro.config.mjs            site + base, react, tailwind vite plugin
vitest.config.ts
src/model/types.ts          all model types
src/model/engine.ts         evaluate(), clampScore()
src/model/model.ts          indicators, variables, interactions, flags, presets, defaults (DATA ONLY)
src/model/references.ts     APA entries keyed by id
src/model/url.ts            configToSearch(), searchToConfig()
src/model/*.test.ts         engine, acceptance, url tests
src/styles/global.css       tokens (light/dark), font-face
src/components/ui/          shadcn primitives (added via CLI only)
src/components/sim/         Simulator.tsx (island) + DecisionPanel, Dashboard, IndicatorMeter, FiredRules, Flags, PresetBar, ComparePanel, ShareButton
src/components/site/        SiteHeader.astro, SiteFooter.astro, HypotheticalNote.astro
src/layouts/Base.astro
src/content.config.ts       "pages" collection (title, owner, status)
src/content/pages/          overview.md, ethics.md, team.md
src/pages/                  index.astro, simulator.astro, ethics.astro, model.astro, references.astro, team.astro
.github/workflows/deploy.yml
CONTRIBUTING.md, README.md
```

---

### Task 1: Scaffold the repo and toolchain

**Files:** Create: `package.json`, `astro.config.mjs`, `vitest.config.ts`, `tsconfig.json`, `.gitignore`, `src/pages/index.astro` (placeholder), `components.json`

**Interfaces:** Produces: `pnpm dev`, `pnpm build`, `pnpm test` scripts; `@/` path alias to `src/`.

- [ ] **Step 1:** `git init` in `C:\Projects\IS201 Final Project` (branch `main`); keep existing `knowledge-base/` and `docs/`.
- [ ] **Step 2:** Create the Astro project non-interactively with pnpm (minimal template, TypeScript strict) in the existing folder, then `pnpm astro add react --yes`, add Tailwind v4 via `@tailwindcss/vite`, then `pnpm dlx shadcn@latest init` following the shadcn **Astro** installation docs (fetch the page first; record what it says). Add `vitest` and `lucide-react`.
- [ ] **Step 3:** In `astro.config.mjs` set `site: 'https://monlqn.github.io'`, `base: '/ducks-campus-surveillance'`, `trailingSlash: 'always'`.
- [ ] **Step 4:** Add a smoke test `src/model/smoke.test.ts` asserting `1 + 1 === 2`; run `pnpm test` → PASS; run `pnpm build` → exits 0 and `dist/index.html` exists.
- [ ] **Step 5:** Commit `chore: scaffold astro + react + tailwind + shadcn + vitest`.

### Task 2: Model types and engine

**Files:** Create: `src/model/types.ts`, `src/model/engine.ts`, `src/model/engine.test.ts`. Delete `smoke.test.ts`.

**Interfaces — Produces:**
```ts
export type IndicatorKey = 'EQ'|'GV'|'SU'|'PR'|'CS'|'EF';
export type VariableId = 'purpose'|'matching'|'participation'|'review'|'processing'|'retention'|'governance';
export type Effects = Partial<Record<IndicatorKey, number>>;
export type Config = Record<VariableId, string>;           // option id per variable
export interface Rationale { why: string; evidence: string[] /* reference keys */; assumptions: string; qualitative?: boolean; owner: string }
export interface Indicator { key: IndicatorKey; name: string; short: string; measures: string }
export interface Option { id: string; label: string; detail: string; effects: Effects; rationale: Rationale }
export interface Variable { id: VariableId; label: string; question: string; options: Option[] }
export interface Branch { when: Partial<Record<VariableId, string[]>>; effects: Effects; label: string }
export interface Interaction { id: string; title: string; pair: [VariableId, VariableId]; branches: Branch[]; rationale: Rationale }
export interface Flag { id: string; when: Partial<Record<VariableId, string[]>>; title: string; body: string; evidence: string[] }
export interface Preset { id: string; label: string; inspiredBy: string; config: Config; note: string }
export interface Model { indicators: Indicator[]; variables: Variable[]; interactions: Interaction[]; flags: Flag[]; presets: Preset[]; defaults: Config; baseline: number }
export interface FiredRule { kind: 'option'|'interaction'; id: string; label: string; effects: Effects }
export interface Result { raw: Record<IndicatorKey, number>; scores: Record<IndicatorKey, number>; fired: FiredRule[]; flags: Flag[] }
export function evaluate(model: Model, config: Config): Result;
export function clampScore(n: number): number;            // 0..100
export function matches(when: Partial<Record<VariableId,string[]>>, config: Config): boolean;
```
An interaction fires **at most one branch** (first matching); each option always contributes a FiredRule (even with empty effects, omit those from `fired`).

- [ ] **Step 1: Write failing tests** in `engine.test.ts` using a two-variable, two-indicator fixture model (not the real model):
  - `baseline applies with no effects` → raw = baseline for every key.
  - `option effects sum` → selecting an option with `{EQ:-10}` gives raw EQ 40.
  - `interaction fires only when every condition matches` and `first matching branch only`.
  - `clamps display but keeps raw` → raw −15 gives score 0 and raw stays −15; raw 105 → score 100.
  - `fired lists option and interaction rules with their effects`; `flags returned when conditions match`.
- [ ] **Step 2:** `pnpm test` → FAIL (module not found).
- [ ] **Step 3:** Implement `types.ts` and `engine.ts` (pure functions, no React).
- [ ] **Step 4:** `pnpm test` → PASS.
- [ ] **Step 5:** Commit `feat(model): types and evaluation engine`.

### Task 3: Model data, references, and acceptance tests

**Files:** Create: `src/model/model.ts` (exports `model: Model`), `src/model/references.ts` (exports `references: Record<string, { apa: string; url: string; status: 'VERIFIED'|'VERIFIED (secondary)' }>`), `src/model/acceptance.test.ts`.

**Interfaces — Consumes:** Task 2 types/`evaluate`. **Produces:** `model`, `references`.

Data comes verbatim from spec §7.2–7.4 (indicator names/measures, every option effect, interaction branches I1–I6) with option ids:
`purpose: attendance|watchlist|analytics` · `matching: one-to-one|one-to-many` · `participation: mandatory|consent|opt-out` · `review: none|spot|all-appeal` · `processing: cloud|campus|on-device` · `retention: delete|semester|indefinite` · `governance: black-box|pia|audit`.
Defaults: `attendance, one-to-one, consent, spot, campus, semester, pia`.
Presets from spec §8 (`lockport`, `skelleftea`, `privacy-first`, `security-max`), labelled "Inspired by …".
Flags (at least): analytics → EU AI Act Art. 5(1)(f); one-to-many or analytics with governance ≠ pia/audit → NPC Circular 2024-02 PIA; consent → power-imbalance cases (Swedish DPA 2019, CNIL 2019); indefinite → DPA Sec. 11(e) and NPC 2024-02 retention; review none → UNESCO human oversight. Each flag body ends with the "legal ≠ ethical" framing where apt.
Every rationale (`why`, `assumptions`) is drafted in plain English from `knowledge-base/evidence.md`; `owner: 'unassigned'`. Reference keys cover every source the spec cites plus the course lessons (Topics 1–6, APA web-page form).

- [ ] **Step 1: Write failing tests** in `acceptance.test.ts` (enumerate all 1,458 configs):
  - `presets score exactly as the spec` → raw EQ/GV/SU/PR/CS/EF: lockport −5/0/20/10/30/85; skelleftea 30/45/35/40/50/60; privacy-first 85/75/30/90/70/25; security-max −5/−15/10/−20/5/90.
  - `no configuration in the top quartile on all six` (75th percentile of clamped scores per indicator).
  - `privacy-first beats security-max on PR and loses on EF`.
  - `every indicator moved by at least 3 variables`.
  - `six interactions cover six distinct pairs` and `each interaction changes an indicator by ≥5 in some config`.
  - `ethical indicators trade off`: an option raising one and lowering another exists for (EQ,PR), (GV,PR), (PR,SU), (CS,SU), (PR,GV).
  - `opt-out beats consent on EQ under one-to-many with attendance purpose`.
  - `privacy-first does not beat every other preset on all five ethical indicators`.
  - `every effect is on the scale` (options ∈ {±5,±10,±20}; interactions also ±15).
  - `every rule and flag has non-empty why/assumptions/body and ≥1 evidence key that exists in references`.
  - `every preset and default config names valid option ids`.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Write `references.ts` then `model.ts`.
- [ ] **Step 4:** `pnpm test` → PASS. If a structural check fails, change the rule (spec §7.1 allows it), note why in the rationale, and update spec §12a numbers.
- [ ] **Step 5:** Commit `feat(model): campus FRT rules, references, acceptance tests`.

### Task 4: URL state

**Files:** Create `src/model/url.ts`, `src/model/url.test.ts`.

**Interfaces — Produces:** `configToSearch(config: Config, model: Model): string` (e.g. `?purpose=attendance&matching=one-to-one…`, only non-default keys), `searchToConfig(search: string, model: Model): Config`, plus `compare` param handling: `searchToCompare(search, model): Config | null` (encoded as `cmp=<id>.<id>…` in variable order).

- [ ] **Step 1: Failing tests:** round-trip every preset; `unknown option id falls back to default for that variable only`; `missing params give defaults`; `garbage string gives defaults`; `compare round-trips and invalid compare returns null`.
- [ ] **Step 2:** FAIL → **Step 3:** implement → **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat(model): shareable URL state`.

### Task 5: Design system and site shell

**Files:** Create `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/site/SiteHeader.astro`, `SiteFooter.astro`, `HypotheticalNote.astro`; modify `src/pages/index.astro`.

- [ ] **Step 1:** Load the `frontend-design` (or `impeccable`) skill and the owner's craft floor before the first UI edit. Decide and write down in `global.css` comments: one self-hosted typeface, semantic tokens (background, foreground, muted, card, border, primary, plus score-band tokens `--score-low/--score-mid/--score-high` and their foregrounds, light and dark), radius, spacing rhythm. Direction from spec §11: civic, editorial, public-interest report with an instrument in it; no surveillance clichés.
- [ ] **Step 2:** `ls src/components/ui` and `node_modules`, fetch shadcn docs per component, then add only: `button`, `card`, `badge`, `radio-group`, `tooltip`, `separator`, `toggle-group` (if compare needs it) via the CLI.
- [ ] **Step 3:** Build `Base.astro` (title, meta description, skip link, header nav: Overview · Simulator · Ethics · How the model works · References · Team & AI use; footer with course line and "Values are hypothetical" note). All hrefs via `BASE_URL`.
- [ ] **Step 4:** `pnpm build` → 0; open `pnpm preview` in the owner's Chrome at desktop width and a 375px width; write the verdict (would this embarrass us in a pitch?) in the commit body.
- [ ] **Step 5:** Commit `feat(ui): tokens, typography, site shell`.

### Task 6: Simulator island

**Files:** Create `src/components/sim/*.tsx` (listed above), `src/pages/simulator.astro`, `src/components/sim/Simulator.test.tsx` (Vitest + `@testing-library/react` + jsdom).

**Interfaces — Consumes:** `model`, `evaluate`, `configToSearch/searchToConfig/searchToCompare`. **Produces:** `<Simulator client:load />`.

Behaviour: decisions panel (one labelled `RadioGroup` per variable, question + option detail); dashboard of six `IndicatorMeter`s (name, score, band colour from tokens, "beyond scale (raw X)" when raw ∉ 0–100, delta vs compare when pinned); "What the rules did" list of fired rules with effects and a link to `model/#<rule-id>`; flags panel; preset bar; "Pin for comparison" + clear; share button copies the current URL (`navigator.clipboard`, visible inline confirmation, no toast). URL updates with `history.replaceState` on every change; initial state read from `location.search`.

- [ ] **Step 1: Failing tests:** `each variable renders as a radiogroup with an accessible name`; `changing an option updates the PR meter text`; `meter exposes 'beyond scale' text when raw < 0` (load `security-max`); `fired rules list includes I1 when one-to-many + none`; `applying a preset sets every radio`; `pinning then changing shows a delta`; `URL search reflects the selection`.
- [ ] **Step 2:** FAIL → **Step 3:** implement (layout per the design pass in Task 5; decisions left/top, dashboard right/sticky on desktop, stacked on mobile) → **Step 4:** PASS.
- [ ] **Step 5:** Chrome check at desktop and 375px: every state seen (default, each preset, compare pinned, beyond-scale, flags showing). Note unseen states if any.
- [ ] **Step 6:** Commit `feat(sim): decision panel, dashboard, rules, flags, presets, compare, share`.

### Task 7: Model transparency and references pages

**Files:** Create `src/pages/model.astro`, `src/pages/references.astro`, `src/components/site/RuleCard.astro`.

- [ ] **Step 1:** `model.astro` renders from `model`: scoring method (baseline, effect scale and how sizes were chosen, clamp and raw display), indicator definitions, every variable/option rule and every interaction as a `RuleCard` (anchor id = option or interaction id; effects; why; evidence links to `references/#<key>`; assumptions & limits; "qualitative" badge where set), assumptions, limitations (does not predict; magnitudes are judgments; evidence mostly non-Philippine; Topics 7–9 pending), prominent hypothetical banner.
- [ ] **Step 2:** `references.astro` renders `references` sorted APA-alphabetically with anchors and a status note.
- [ ] **Step 3:** Add a build-output test `src/model/links.test.ts`: every evidence key used in `model` has an entry; every `references` entry is used at least once or is a course lesson.
- [ ] **Step 4:** `pnpm test && pnpm build` → PASS; open both pages in Chrome (desktop + 375px).
- [ ] **Step 5:** Commit `feat(site): model transparency and references generated from model data`.

### Task 8: Prose pages (drafts the group will own)

**Files:** Create `src/content.config.ts` (collection `pages`, schema `{ title: string, summary: string, owner: string, status: 'draft'|'reviewed' }`), `src/content/pages/overview.md`, `ethics.md`, `team.md`; `src/pages/index.astro`, `ethics.astro`, `team.astro`.

- [ ] **Step 1:** `overview.md`: context (FRT in universities; Philippine legal setting via DPA Sec. 11 and NPC Circular 2024-02; Lockport, Skellefteå, UCLA), stakeholders (students incl. minors and face-covering students, faculty, security office, IT/DPO, administration, vendor, parents, NPC, campus community: each with interest and risk), the guiding question, call to the simulator.
- [ ] **Step 2:** `ethics.md`: the main trade-offs (security vs privacy; oversight vs privacy; accountability vs minimization; equity audit vs data collection; privacy-by-design vs sustainability cost) each through the four lenses; competing stakeholder interests; "legal is not the same as ethical"; links into `model/#…`.
- [ ] **Step 3:** `team.md`: member/role table with placeholders, and the AI-use disclosure per spec §12a (tool: Claude by Anthropic; what it drafted; how sources were verified; what members revised; owner fills names).
- [ ] **Step 4:** Every claim cites a key that exists in `references.ts`; `pnpm build` passes (content schema validates); read each page in Chrome.
- [ ] **Step 5:** Commit `content: draft overview, ethics, team & AI-use pages`.

### Task 9: Collaboration docs, CI, and deploy

**Files:** Create `.github/workflows/deploy.yml`, `CONTRIBUTING.md`, `README.md`, `src/model/dist-links.test.ts` (runs against `dist/` when present).

- [ ] **Step 1:** `deploy.yml`: on push to `main` and manual dispatch → pnpm install → `pnpm test` → `pnpm build` → upload Pages artifact → deploy (official `actions/deploy-pages`). Tests failing blocks deploy.
- [ ] **Step 2:** `dist-links.test.ts`: crawl every `dist/**/*.html`, assert each internal `href`/`src` starts with `/ducks-campus-surveillance/` and the target file exists.
- [ ] **Step 3:** `CONTRIBUTING.md` in plain language: editing a Markdown page on github.com; editing a rule's `why`/`assumptions` in `model.ts` (what not to touch); section ownership table (one section per member, status draft→reviewed); how to run locally; what CI failures mean. `README.md`: what the project is, live link, how to run.
- [ ] **Step 4:** **Ask the owner to confirm** creating the public repo `monlqn/ducks-campus-surveillance` and enabling Pages. Then `gh repo create … --public --source . --push`, enable Pages with GitHub Actions as source, wait for the workflow, open the live URL in Chrome.
- [ ] **Step 5:** Commit `ci: test-gated GitHub Pages deploy; contributing guide` (before the push in Step 4).

### Task 10: Seen-and-judged pass

- [ ] **Step 1:** On the live URL in the owner's Chrome, list every page and simulator state; mark each seen at desktop and 375px.
- [ ] **Step 2:** Name the largest empty area per page and whether it is intended; check nothing crowds an edge.
- [ ] **Step 3:** Fix what fails (via primitives/variants, not one-offs), redeploy, re-see.
- [ ] **Step 4:** Write the verdict ("would this embarrass us in a pitch? yes/no, why") and the list of anything unseen into the handover message.
