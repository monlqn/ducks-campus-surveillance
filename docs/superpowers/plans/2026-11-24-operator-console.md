# Operator Console Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the simulator into a CampusID operator's desk where alerts pause the day and the visitor's Confirm /
Review / Dismiss calls change outcomes and, at the end-of-day verdict, the scores.

**Architecture:** The model gains decision rules (sourced, like option rules) and alert data on day events; a pure
`applyDecisions` adds decision effects to `evaluate`'s result. A pure shift reducer (`shift.ts`) owns the clock,
pauses, calls and restarts; `useDay` becomes a thin hook over it. The console is re-laid out as a desk (rules column,
alert card over the map, audit and record on the right) with an end-of-day verdict.

**Tech Stack:** Astro 7, React 19, TypeScript, Tailwind v4 tokens, shadcn (Drawer on vaul), Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-11-24-operator-console-design.md`

## Global Constraints

- Every score effect is a model rule with a `Rationale` (why, evidence keys, assumptions, owner: `OWNER`); no effect
  without evidence.
- New references are verified against the publisher's page before use; `status: 'VERIFIED'` only after that check.
- No real faces, photos, people or institutions' marks; people are fictional "First L." names from `roster.ts`.
- Semantic tokens only; alarm (`#FF5B2E`) is a fill, never text on cobalt; text on an alarm fill uses `text-on-alarm`.
- Truth of an alert is never shown before the verdict (no copy, no colour, no score change reveals it).
- Locked out when `review === 'none'`: alerts auto-action, buttons disabled with the reason, the day does not pause.
- Spot checks: the operator decides every second alert in time order (the 1st, 3rd, …); the rest auto-action.
- No timers or countdowns on decisions.
- Performance: per-frame updates only through the existing walk/clock path and SVG attributes; never reorder or
  CSS-transform large SVG subtrees per frame.
- Commits carry no Claude co-author or attribution line.

## Review Focus

1. Changing a rule while an alert waits: the rules must not change (controls disabled with the reason), never a
   silent restart that loses the pending call. Test in Task 5.
2. Play again after the verdict: decisions cleared, scores back to the rule scores, verdict hidden. Test in Task 3.
3. A shared link (rules only) opened fresh: same rule scores as the sender saw before their verdict; no decision
   effects. Test in Task 5.
4. Reduced motion: step mode reaches every alert without animation and still lets the operator decide. Test in Task 3.
5. Keyboard C / R / D: act only while an alert waits for the operator, never while focus is in the setup select or
   when locked out. Test in Task 4.

---

### Task 1: Decision rules, sources and `applyDecisions`

**Files:**
- Modify: `src/model/types.ts`, `src/model/model.ts`, `src/model/references.ts`, `src/model/engine.ts`
- Test: `src/model/decisions.test.ts` (new), `src/model/acceptance.test.ts` (references stay resolvable)

**Interfaces:**
- Produces:
  - `type Choice = 'confirm' | 'review' | 'dismiss'`; `type Truth = 'true' | 'false'`
  - `interface DecisionRule { id: string; choice: Choice; truth: Truth; label: string; effects: Effects; rationale: Rationale }`
    with `id = \`decision-${choice}-${truth}\``
  - `Model.decisions: DecisionRule[]` (six rules)
  - `FiredRule.kind: 'option' | 'interaction' | 'decision'`
  - `applyDecisions(result: Result, calls: { choice: Choice; truth: Truth }[], model: Model): Result` in `engine.ts`:
    adds each call's rule effects to `raw`, re-clamps `scores`, appends one `fired` entry per distinct rule with the
    summed effects and label `"${label} ×${n}"` when n > 1.

- [ ] **Step 1: Verify the two new sources.** Open each publisher page and confirm authors, year, title, venue:
  Skitka, Mosier & Burdick (1999), "Does automation bias decision-making?", *International Journal of
  Human-Computer Studies* 51(5), 991–1006, doi 10.1006/ijhc.1999.0252; Goddard, Roudsari & Wyatt (2012), "Automation
  bias: a systematic review of frequency, effect mediators, and mitigators", *JAMIA* 19(1), 121–127, doi
  10.1136/amiajnl-2011-000089. Record keys `skitka1999`, `goddard2012`. If a detail differs, use the publisher's.
- [ ] **Step 2: Write the failing tests** in `src/model/decisions.test.ts`:

```ts
test('six decision rules, one per choice and truth, each sourced', () => {
  expect(model.decisions).toHaveLength(6);
  for (const choice of ['confirm', 'review', 'dismiss']) for (const truth of ['true', 'false'])
    expect(model.decisions.find((d) => d.id === `decision-${choice}-${truth}`)).toBeDefined();
  for (const d of model.decisions) for (const k of d.rationale.evidence) expect(references[k] ?? k.startsWith('topic')).toBeTruthy();
});
test('directions: confirming a false alert costs equity and governance; dismissing a true one costs security', () => {
  const d = (id: string) => model.decisions.find((x) => x.id === id)!.effects;
  expect(d('decision-confirm-false').EQ).toBeLessThan(0);
  expect(d('decision-confirm-false').GV).toBeLessThan(0);
  expect(d('decision-dismiss-true').CS).toBeLessThan(0);
  expect(d('decision-review-false').EF).toBeLessThan(0);
  expect(d('decision-review-true').EF).toBeLessThan(0);
});
test('applyDecisions adds effects, clamps, and lists each rule once', () => {
  const base = evaluate(model, model.defaults);
  const r = applyDecisions(base, [{ choice: 'confirm', truth: 'false' }, { choice: 'confirm', truth: 'false' }], model);
  const e = model.decisions.find((x) => x.id === 'decision-confirm-false')!.effects;
  expect(r.raw.EQ).toBe(base.raw.EQ + 2 * (e.EQ ?? 0));
  expect(r.fired.filter((f) => f.kind === 'decision')).toHaveLength(1);
  expect(applyDecisions(base, [], model)).toEqual(base);
});
```

- [ ] **Step 3: Run** `pnpm vitest run src/model/decisions.test.ts` — Expected: FAIL (`model.decisions` undefined).
- [ ] **Step 4: Implement.** Types in `types.ts`; references (APA 7) in `references.ts` under a new
  "// Human oversight" group; six rules in `model.ts` after `interactions` with these effects:
  confirm-false `{ EQ: -6, GV: -4 }`, confirm-true `{ CS: 4, EF: 2 }`, review-false `{ EF: -2, PR: -1 }`,
  review-true `{ EF: -2, PR: -1, CS: 2 }`, dismiss-false `{ EQ: 3 }`, dismiss-true `{ CS: -8 }`.
  Rationales cite `skitka1999` / `goddard2012` (automation bias), `nist8280` ("what matters then is the human
  response"), `unesco2021`, `acm2018`, `topic5`; each states it scores one operator call and is illustrative.
  `applyDecisions` in `engine.ts`.
- [ ] **Step 5: Run** `pnpm vitest run src/model` — Expected: PASS, including acceptance (every evidence key resolves).
- [ ] **Step 6: Commit** `git commit -m "feat(model): operator decision rules with sources"`

### Task 2: Alerts on the day, the Operator shift case, true alerts

**Files:**
- Modify: `src/model/types.ts`, `src/model/day.ts`, `src/model/model.ts`, `src/model/roster.ts`, `src/model/url.ts`
- Test: `src/model/alerts.test.ts` (new); existing `day-acceptance.test.ts`, `url.test.ts`, `roster.test.ts`

**Interfaces:**
- Consumes: `Choice`, `Truth` (Task 1).
- Produces:
  - `interface AlertSpec { id: string; truth: Truth; score: number; kind: 'attendance' | 'identity' | 'watchlist';
    outcomes: Record<Choice, { line: string; outcome: Outcome; stamp?: string }> }`; `EventRule.alert?: AlertSpec`
    (carried onto `DayEvent`). The same `AlertSpec` object is shared by a person's review-variant events.
  - `operatorMode(config: Config): 'locked' | 'sample' | 'all'` (none → locked, spot → sample, all-appeal → all)
  - `callsNeeded(day: DayEvent[], config: Config): string[]` — event ids of alerts the operator must decide, in time
    order (every alert for `all`; 1st, 3rd, … for `sample`; none for `locked`)
  - `resolveCall(event: DayEvent, choice: Choice, config: Config): DayEvent` — the event with the chosen outcome's
    line/outcome/stamp; for Carla's alert with `retention: 'delete'` and choice `review`, the existing
    "APPEAL FAILED" line and stamp.
  - Preset `operator-shift` (label "Operator shift", inspiredBy "A fictional shift at the CampusID desk"):
    `{ purpose: 'watchlist', matching: 'one-to-many', participation: 'consent', review: 'all-appeal',
    processing: 'campus', retention: 'semester', governance: 'pia' }`.
  - `searchToConfig(search, model, start = model.defaults)`: `start` fills absent variables.

- [ ] **Step 1: Write the failing tests** in `src/model/alerts.test.ts`:

```ts
const shift = model.presets.find((p) => p.id === 'operator-shift')!.config;
test('the operator shift has alerts, about one in three or four of them true', () => {
  const alerts = simulateDay(shift).filter((e) => e.alert);
  expect(alerts.length).toBeGreaterThanOrEqual(4);
  const truths = alerts.filter((e) => e.alert!.truth === 'true').length;
  expect(truths).toBeGreaterThanOrEqual(1);
  expect(truths / alerts.length).toBeLessThanOrEqual(0.4);
});
test('every alert gives all three choices an outcome', () => { /* for each alert: outcomes.confirm/review/dismiss have a line */ });
test('review setting decides who calls', () => {
  expect(operatorMode({ ...shift, review: 'none' })).toBe('locked');
  expect(callsNeeded(simulateDay({ ...shift, review: 'none' }), { ...shift, review: 'none' })).toEqual([]);
  const spot = { ...shift, review: 'spot' };
  const all = simulateDay(spot).filter((e) => e.alert).map((e) => e.id);
  expect(callsNeeded(simulateDay(spot), spot)).toEqual(all.filter((_, i) => i % 2 === 0));
  expect(callsNeeded(simulateDay(shift), shift)).toHaveLength(simulateDay(shift).filter((e) => e.alert).length);
});
test('each person has one alert under every review setting (Carla included under spot)', () => {
  for (const review of ['none', 'spot', 'all-appeal']) {
    const ids = simulateDay({ ...shift, review }).filter((e) => e.alert).map((e) => e.alert!.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('carla');
  }
});
test('reviewing Carla when records are deleted cannot be checked', () => {
  const c = { ...shift, retention: 'delete' };
  const carla = simulateDay(c).find((e) => e.alert?.id === 'carla')!;
  expect(resolveCall(carla, 'review', c).stamp).toBe('APPEAL FAILED');
});
test('no alert reveals its truth in its line or stamp before the verdict', () => {
  for (const e of simulateDay(shift).filter((x) => x.alert)) expect(`${e.line} ${e.stamp ?? ''}`).not.toMatch(/\b(true|false) alert\b/i);
});
test('anti-goal: no always-the-same button wins every score on the operator shift', () => {
  const alerts = simulateDay(shift).filter((e) => e.alert);
  const base = evaluate(model, shift);
  const play = (choice: Choice) => applyDecisions(base, alerts.map((e) => ({ choice, truth: e.alert!.truth })), model).raw;
  const runs = (['confirm', 'review', 'dismiss'] as const).map(play);
  for (const r of runs) {
    const others = runs.filter((o) => o !== r);
    const winsAll = model.indicators.every((i) => others.every((o) => r[i.key] >= o[i.key]));
    expect(winsAll).toBe(false);
  }
});
test('searchToConfig starts from the given config', () => {
  expect(searchToConfig('', model, shift)).toEqual(shift);
  expect(searchToConfig('?review=spot', model, shift).review).toBe('spot');
});
```

- [ ] **Step 2: Run** `pnpm vitest run src/model/alerts.test.ts` — Expected: FAIL (no `operator-shift`, no `alert`).
- [ ] **Step 3: Implement.**
  - Alert data on: Ben's three events (`id: 'ben'`, identity, false, score 0.87), Carla's events (`'carla'`,
    attendance, false, 0.79) plus a new `carla-spot` event (review spot, 1:N, cloud/campus) in the group's style,
    Gino (`'gino'`, identity, false, 0.82), Hector (`'hector'`, watchlist, false, 0.91).
  - Two true alerts (new roster people, `named: true`, "First L." names, Filipino first names not already used):
    `paolo-skips` 08:05 IS 201 classroom, attendance, true, 0.93, when `{ matching: ['one-to-many'], processing:
    ['cloud', 'campus'] }`; `banned-visitor` 16:40 Gate 3, watchlist, true, 0.95, when `{ purpose: ['watchlist',
    'analytics'], matching: ['one-to-many'] }` — a person under a campus ban for a stated lawful reason. Lines and
    each choice's outcome written in the day's voice with the `ILLUSTRATIVE` note; flag both for the owner's review in
    the commit message.
  - The automatic outcome of an alert is its event as written today (unchanged lines). Each `outcomes` entry:
    confirm → the harm/gain line, review → the "checked and cleared/confirmed after a delay" line, dismiss → the
    "let go" line.
  - `operator-shift` is appended to `model.presets` (the setup menu lists it last); its `note` says it is a fictional
    shift at the CampusID desk, not a real school's case.
  - `searchToConfig` third parameter.
- [ ] **Step 4: Run** `pnpm vitest run src/model` — Expected: PASS; update `day-acceptance.test.ts` expectations
  only where the new events legitimately appear (list each changed expectation in the commit body).
- [ ] **Step 5: Commit** `git commit -m "feat(model): alerts, two true alerts, Operator shift case"`

### Task 3: The shift reducer (clock, pauses, calls, restart, step mode)

**Files:**
- Create: `src/components/console/shift.ts`
- Modify: `src/components/console/useDay.ts` (becomes a hook over the reducer)
- Test: `src/components/console/shift.test.ts`

**Interfaces:**
- Consumes: `callsNeeded`, `resolveCall`, `DayEvent`, `Choice` (Task 2).
- Produces:
  - `interface ShiftState { clock: number; status: 'ready' | 'running' | 'paused' | 'waiting' | 'ended';
    calls: Record<string, Choice>; waitingOn?: string; step: boolean }`
  - `type ShiftAction = { type: 'start' } | { type: 'pause' } | { type: 'tick'; dt: number } | { type: 'decide';
    choice: Choice } | { type: 'showAll' } | { type: 'restart' } | { type: 'next' }`
  - `shiftReducer(day: DayEvent[], needed: string[]) => (s: ShiftState, a: ShiftAction) => ShiftState`
  - `initialShift(step: boolean): ShiftState` — `clock: DAY_START, status: 'ready'`.
  - `useDay(day, needed)` returns `{ clock, status, playing, walk, calls, waitingOn, start, pause, decide, showAll,
    restart, next, ended }` (`playing = status === 'running'`, `ended = status === 'ended'`).

- [ ] **Step 1: Write the failing tests** (pure reducer; `day` from `simulateDay(shift)`):

```ts
test('starts ready at 06:00', () => expect(initialShift(false)).toMatchObject({ clock: DAY_START, status: 'ready' }));
test('ticking stops at an alert the operator must decide, and waits', () => {
  let s = reduce(initialShift(false), { type: 'start' });
  s = reduce(s, { type: 'tick', dt: 999 });
  expect(s.status).toBe('waiting');
  expect(s.waitingOn).toBe(needed[0]);
  expect(s.clock).toBe(toMinutes(day.find((e) => e.id === needed[0])!.time));
});
test('deciding records the call and resumes', () => { /* decide confirm → calls[needed[0]] === 'confirm', status 'running' */ });
test('locked out: ticking never waits', () => { /* needed = [] → tick to end → status 'ended', calls {} */ });
test('show whole day ends with undecided alerts left undecided (auto-actioned)', () => { /* calls unchanged, status 'ended' */ });
test('restart clears calls and returns to ready', () => { /* after a decide + showAll, restart → calls {}, ready */ });
test('step mode: start jumps straight to the next alert; next jumps on, without ticks', () => {
  let s = reduce(initialShift(true), { type: 'start' });
  expect(s.status).toBe('waiting');
  s = reduce(s, { type: 'decide', choice: 'dismiss' });
  expect(['waiting', 'ended']).toContain(s.status);
});
```

- [ ] **Step 2: Run** `pnpm vitest run src/components/console/shift.test.ts` — Expected: FAIL (module missing).
- [ ] **Step 3: Implement** the reducer (a tick advances `clock` by `dt * (DAY_END - DAY_START) / PLAY_SECONDS`,
  clamped to the first undecided needed alert's time; reaching it sets `waiting`). In step mode `start`/`decide`/`next`
  jump `clock` to the next needed alert (or `DAY_END`). `useDay` keeps its rAF loop and `walk`, dispatching `tick`;
  it uses step mode when `prefersReducedMotion()`.
- [ ] **Step 4: Run** `pnpm vitest run` — Expected: PASS (Console tests may need `start` in place of `play`; adjust
  the helper, not the assertions).
- [ ] **Step 5: Commit** `git commit -m "feat(console): shift reducer with alert pauses and step mode"`

### Task 4: The alert card

**Files:**
- Create: `src/components/console/AlertCard.tsx`
- Test: `src/components/console/AlertCard.test.tsx`

**Interfaces:**
- Consumes: `CameraFeed` (`event`, `number`, `reader`), `cameraFor`, `operatorMode`, `Choice`.
- Produces: `AlertCard({ event, config, mode, onDecide }: { event: DayEvent; config: Config; mode: 'locked' |
  'sample' | 'all'; onDecide: (c: Choice) => void })`.

- [ ] **Step 1: Write the failing tests:** renders the feed, the person, "match 0.87" and three buttons named
  "Confirm", "Send for review", "Dismiss"; clicking each calls `onDecide` with its choice; keys `c`, `r`, `d` do the
  same while the card is mounted and enabled, and do nothing when focus is in a `select`; `mode="locked"` renders the
  buttons disabled with the text "Actioned automatically: no human review" and keys do nothing; nothing in the card's
  text reveals truth (`/\b(true|false)\b/i` absent outside the person's name).
- [ ] **Step 2: Run** — Expected: FAIL (module missing).
- [ ] **Step 3: Implement.** Card on `bg-scene-edge` with the feed left, details right (person, place, time, kind,
  "match 0.87 · the system is not told who this really is" as the quiet line), buttons: Confirm `btn btn--primary`,
  Send for review and Dismiss quiet outline buttons; `aria-live="assertive"` heading "Alert: decide" when it mounts;
  focus moves to the card's heading on mount (not to a button, so a stray Enter cannot decide).
- [ ] **Step 4: Run** `pnpm vitest run src/components/console/AlertCard.test.tsx` — Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(console): alert card with three calls"`

### Task 5: The desk layout and wiring

**Files:**
- Modify: `src/components/console/Console.tsx`, `ConsoleBar.tsx`, `Record.tsx`, `Audit.tsx`, `SettingsRail.tsx`
- Test: `src/components/console/Console.test.tsx`

**Interfaces:**
- Consumes: Tasks 1–4.
- Produces: the desk at ≥1024px: left column `SettingsRail` always open (width 320px, scrolls), centre column alert
  card (when waiting) over the map and day track, right column audit and record. Below 1024px: today's bar, rules
  drawer, and an open alert as a vaul bottom sheet that cannot be dragged closed while waiting.

- [ ] **Step 1: Write the failing tests** (Console):
  - first visit with no query opens on the Operator shift: the setup select shows "Operator shift", the bar shows
    "Start shift", and the record says the day has not begun;
  - after Start and ticks (fake timers), an alert card appears and the clock stops; deciding hides it and the record
    shows the entry marked "Your call: Dismiss" (etc.);
  - while an alert waits, the rules controls are disabled and say "Decide the alert first";
  - changing a rule mid-shift (not waiting) restarts: calls cleared, status ready, a polite notice "Rules changed:
    the shift starts again";
  - the audit shows "2 calls pending" after two decisions and unchanged scores;
  - with `?review=none` the card shows the locked state and the day does not pause;
  - a shared link with rules only (`?purpose=watchlist&matching=one-to-many&review=all-appeal`) shows the rule scores
    of `evaluate` exactly.
- [ ] **Step 2: Run** `pnpm vitest run src/components/console/Console.test.tsx` — Expected: the new tests FAIL.
- [ ] **Step 3: Implement.** `searchToConfig(readUrl(), model, operatorShift.config)`; `useDay(day, needed)`; focus =
  waiting alert ?? selected ?? latest; rows use `resolveCall` for decided alerts; `ConsoleBar` shows Start shift /
  Pause / Resume and the clock; `SettingsRail` gains `disabled?: string` (reason) and the desk renders it in the left
  column at `lg`; `RulesDrawer` only below `lg`; `Record` marks `yourCall?: Choice` rows; `Audit` gains
  `pending?: number`.
- [ ] **Step 4: Run** `pnpm vitest run` and `pnpm astro check` — Expected: all PASS, 0 errors.
- [ ] **Step 5: Look at it** in the owner's Chrome at 1440×900 and 1024×768, and a phone viewport in Playwright
  (390×844): the desk, an alert waiting, a decision, locked out. Fix what you see before committing.
- [ ] **Step 6: Commit** `git commit -m "feat(console): operator desk layout and alert flow"`

### Task 6: End-of-day verdict

**Files:**
- Create: `src/components/console/Verdict.tsx`
- Modify: `Console.tsx`
- Test: `src/components/console/Verdict.test.tsx`

**Interfaces:**
- Consumes: `applyDecisions`, `resolveCall`, calls from the shift.
- Produces: `Verdict({ day, calls, mode, before, after, onAgain }: { day: DayEvent[]; calls: Record<string, Choice>;
  mode; before: Result; after: Result; onAgain: () => void })`.

- [ ] **Step 1: Write the failing tests:** at `ended`, the verdict lists every alert in time order with "You: Confirm"
  / "Automatic" and the truth now revealed ("It was Ben: the match was wrong" / "The match was right"), the score
  change per indicator (`after − before`), and a "Play the shift again" button calling `onAgain`; the audit then shows
  `after` scores; with no calls (locked out) it says the system decided everything and shows no decision effects.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** as a sheet over the map area (`bg-sheet text-sheet-ink`, paper style), dismissible to
  look at the map, reopenable from the bar ("Verdict").
- [ ] **Step 4: Run** `pnpm vitest run` — Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(console): end-of-day verdict reveals the truth"`

### Task 7: Decisions on /model and in the fired rules

**Files:**
- Modify: `src/pages/model.astro`, `src/components/site/RuleCard.astro`, `src/components/sim/FiredRules.tsx`,
  `src/model/citations.ts`
- Test: `src/model/citations.test.ts`, `src/components/console/Console.test.tsx`

- [ ] **Step 1: Write the failing tests:** `citingRules(model)` includes `decision-*` anchors for `skitka1999`;
  after a verdict with calls, "What the rules did" lists a "Your decisions" group whose links point to
  `/model/#decision-confirm-false` etc.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** a "Your decisions" section on /model (after Interactions) rendering the six rules with
  `RuleCard kind="decision"`, a table-of-contents entry, and FiredRules grouping `kind === 'decision'` first.
- [ ] **Step 4: Run** `pnpm vitest run && pnpm astro build` — Expected: PASS; `dist-links.test` passes.
- [ ] **Step 5: Commit** `git commit -m "feat(model-page): operator decision rules"`
